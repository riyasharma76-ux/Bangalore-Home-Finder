import os

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel
import json

import utils
import listings


app = FastAPI()


origins = [
    "https://bangalore-home-finder-2.onrender.com",
]
if frontend_origin := os.environ.get("FRONTEND_ORIGIN"):
    origins.append(frontend_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Load the model and columns when server starts
utils.load_saved_artifacts()
listings.initialize_postgres()


# ---------------- HOME API ----------------

@app.get("/")
def home():
    return {
        "message": "Bangalore House Price Prediction API is Running 🚀"
    }


# ---------------- PRICE PREDICTION ----------------

class HouseData(BaseModel):
    location: str
    total_sqft: float
    bhk: int
    bath: int



@app.get("/get_location_names")
def get_location_names():
    return {
        "locations": utils.get_location_names()
    }



@app.post("/predict")
def predict(data: HouseData):

    estimated_price = utils.get_estimated_price(
        data.location,
        data.total_sqft,
        data.bhk,
        data.bath
    )

    return {
        "estimated_price": estimated_price
    }



# ---------------- PROPERTY API ----------------

@app.get("/properties")
def get_properties():

    return listings.get_listings() + utils.get_properties()


def supported_location(value: str) -> str:
    location = value.strip().lower()
    if location not in utils.get_location_names():
        raise HTTPException(status_code=422, detail="Choose a supported location.")
    return location


@app.post("/properties", status_code=201)
def create_property(data: listings.ListingInput, response: Response):
    response.headers["Cache-Control"] = "no-store"
    location = supported_location(data.location)
    try:
        return listings.create_listing(data, location)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


listing_auth = HTTPBearer(auto_error=False)


def management_key(credentials: HTTPAuthorizationCredentials | None = Depends(listing_auth)) -> str:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Enter your listing management key.")
    return credentials.credentials


def manage_listing(operation, *args):
    try:
        return operation(*args)
    except LookupError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error)) from error
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@app.get("/properties/{property_id}/manage")
def get_managed_property(property_id: int, response: Response, key: str = Depends(management_key)):
    response.headers["Cache-Control"] = "no-store"
    return manage_listing(listings.get_managed_listing, property_id, key)


@app.put("/properties/{property_id}")
def update_property(property_id: int, data: listings.ListingUpdate, key: str = Depends(management_key)):
    return manage_listing(listings.update_listing, property_id, key, data, supported_location(data.location))


@app.delete("/properties/{property_id}", status_code=204)
def delete_property(property_id: int, key: str = Depends(management_key)):
    manage_listing(listings.delete_listing, property_id, key)
    return Response(status_code=204)


@app.get("/properties/{property_id}/image")
def property_image(property_id: int):
    image = listings.get_image(property_id)
    if image is None:
        raise HTTPException(status_code=404, detail="Image not found.")
    content, media_type = image
    return Response(content, media_type=media_type, headers={"X-Content-Type-Options": "nosniff"})



# ---------------- LOGIN SIGNUP ----------------


class User(BaseModel):
    name: str
    email: str
    phone: str
    password: str
    role: str



class LoginUser(BaseModel):
    email: str
    password: str



# Signup API

@app.post("/signup")
def signup(user: User):

    try:
        with open("users.json", "r") as file:
            users = json.load(file)

    except FileNotFoundError:
        users = []


    new_user = {
        "id": len(users) + 1,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "password": user.password,
        "role": user.role
    }


    users.append(new_user)


    with open("users.json", "w") as file:
        json.dump(users, file, indent=4)


    return {
        "message": "Signup successful",
        "user": new_user
    }



# Login API

@app.post("/login")
def login(user: LoginUser):

    try:
        with open("users.json", "r") as file:
            users = json.load(file)

    except FileNotFoundError:
        users = []


    for existing_user in users:

        if (
            existing_user["email"] == user.email
            and existing_user["password"] == user.password
        ):

            return {
                "message": "Login successful",
                "user": existing_user
            }


    return {
        "message": "Invalid email or password"
    }
