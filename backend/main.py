from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json

import utils


origins = [
    "http://localhost:5173",
    "http://localhost:5175",

    # Replace this with your actual frontend Render URL
    "https://bangalore-home-finder-2.onrender.com",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the model and columns when server starts
utils.load_saved_artifacts()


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

    return utils.get_properties()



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