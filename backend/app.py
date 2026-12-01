from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

HEADERS = {"User-Agent": "SkiWaxApp (Sebcasbro@users.noreply.github.com)"}


@app.route("/wax")
def wax():
    choice = request.args.get("time", "now").strip().lower()
    place = request.args.get("place", "SMR").strip().upper()
    return jsonify({"recommendation": main(choice, place)})


def main(choice, place):
    if choice == "now":
        index = 0
    elif choice == "tomorrow":
        index = 24
    elif choice == "3 days":
        index = 72
    elif choice == "nextweek":
        index = 144
    else:
        index = 1
    t = temp(index, place)
    if t < -10:
        return "Glide: green(swix), blue(Toko) Kick: green(Swix), blue(Toko)"
    elif -10 <= t < -6:
        return "Glide: blue(swix), blue/red(Toko) Kick: blue(Swix), blue(Toko)"
    elif -6 <= t < -2:
        return "Glide: violet(swix), red(Toko) Kick: blue extra(Swix), blue/red(Toko)"
    elif -2 <= t <= 0:
        return "Glide: red(swix), yellow(Toko) Kick: violet(Swix), red(Toko)"
    else:
        return "Glide: yellow(swix), yellow(Toko) Kick: red/yellow or klister(Swix), yellow or klister(Toko)"


def getlocation(place):
    SMR = [40.0369, -105.8406]
    DTR = [39.9547, -105.7878]
    if place == "DTR":
        x, y = DTR
    else:
        x, y = SMR
    response = requests.get(f"https://api.weather.gov/points/{x},{y}", headers=HEADERS)
    o = response.json()
    office = o["properties"]["gridId"]
    gridX = o["properties"]["gridX"]
    gridY = o["properties"]["gridY"]
    return office, gridX, gridY


def dewtemp(index, place):
    office, gridX, gridY = getlocation(place)
    response = requests.get(f"https://api.weather.gov/gridpoints/{office}/{gridX},{gridY}/forecast/hourly", headers=HEADERS)
    o = response.json()
    return round(o["properties"]["periods"][index]["dewpoint"]["value"], 2)


def airtemp(index, place):
    office, gridX, gridY = getlocation(place)
    response = requests.get(f"https://api.weather.gov/gridpoints/{office}/{gridX},{gridY}/forecast/hourly", headers=HEADERS)
    o = response.json()
    return o["properties"]["periods"][index]["temperature"]


def snowtemp(air, dew):
    return air - ((air - dew) / 3)


def temp(index, place):
    x = dewtemp(index, place)
    y = (airtemp(index, place) - 32) * 5 / 9
    return round(snowtemp(y, x))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
