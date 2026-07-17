import json
import pickle
import numpy as np
import pandas as pd

__locations = None
__data_columns = None
__model = None
__dataframe = None


def load_saved_artifacts():
    print("Loading saved artifacts...")

    global __data_columns
    global __locations

    with open("./artifacts/columns.json", "r") as f:
        __data_columns = json.load(f)["data_columns"]
        __locations = __data_columns[3:]

    global __model

    with open("./artifacts/banglore_home_prices_model.pickle", "rb") as f:
        __model = pickle.load(f)

    global __dataframe
    __dataframe = pd.read_csv("./artifacts/Bengaluru_House_Data.csv")

    print("Artifacts loaded successfully!")


def get_location_names():
    return __locations


def get_estimated_price(location, sqft, bhk, bath):

    try:
        loc_index = __data_columns.index(location.lower())
    except:
        loc_index = -1

    x = np.zeros(len(__data_columns))

    x[0] = sqft
    x[1] = bath
    x[2] = bhk

    if loc_index >= 0:
        x[loc_index] = 1

    return round(__model.predict([x])[0], 2)


def get_properties():

    df = __dataframe.copy()

    # Replace NaN values
    df = df.fillna("")

    # Furnishing
    furnishing = ["Furnished", "Unfurnished"]

    df["furnishing"] = [
        furnishing[i % 2]
        for i in range(len(df))
    ]

    # Facing
    facings = [
        "North",
        "South",
        "East",
        "West",
        "North-East",
        "North-West",
        "South-East",
        "South-West"
    ]

    df["facing"] = [
        facings[i % len(facings)]
        for i in range(len(df))
    ]

    # Property Type & Listing Type
    property_types = []
    listing_types = []

    for i in range(len(df)):

        if i % 6 == 0:
            property_types.append("Flat")
            listing_types.append("Buy")

        elif i % 6 == 1:
            property_types.append("Flat")
            listing_types.append("Rent")

        elif i % 6 == 2:
            property_types.append("Apartment")
            listing_types.append("Buy")

        elif i % 6 == 3:
            property_types.append("Apartment")
            listing_types.append("Rent")

        elif i % 6 == 4:
            property_types.append("Plot")
            listing_types.append("Buy")

        else:
            property_types.append("Plot")
            listing_types.append("Rent")

    df["property_type"] = property_types
    df["listing_type"] = listing_types

    # Images
    images = [
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAxE9CECq8E79KRQWl22-CRZWmz4ebl5aY87OOrHRp5w&s=10",   # Flat
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReIHnJIkAvDeJ3GBOSd8xakD7wBeaBKg4qtuUnBeTGRw&s=10",   # Apartment
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0I3GDt3-V9hck4MkHThBn9YvsWBqPBcBaQhFGGFU7m_E1Crc8JjT2d2M&s=10"    # Plot
    ]

    image_list = []

    for property_type in df["property_type"]:

        if property_type == "Flat":
            image_list.append(images[0])

        elif property_type == "Apartment":
            image_list.append(images[1])

        else:
            image_list.append(images[2])

    df["image"] = image_list

    # Prices
    buy_prices = [
        45,
        58,
        72,
        85,
        95,
        120,
        145,
        180,
        250
    ]

    rent_prices = [
        12000,
        15000,
        18000,
        22000,
        25000,
        30000,
        35000,
        40000
    ]

    prices = []

    for i in range(len(df)):

        if df.loc[i, "listing_type"] == "Buy":
            prices.append(
                buy_prices[i % len(buy_prices)]
            )
        else:
            prices.append(
                rent_prices[i % len(rent_prices)]
            )

    df["price"] = prices

    df["id"] = range(1, len(df) + 1)

    return df.head(100).to_dict(orient="records")