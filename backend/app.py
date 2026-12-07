from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

HEADERS = {"User-Agent": "SkiWaxApp (Sebcasbro@users.noreply.github.com)"}


@app.route("/wax")
def wax():
    place = request.args.get("place", "SMR").strip().upper()
    UserDate = request.args.get("date", "").strip()
    UserTime = request.args.get("time", "").strip()
    return jsonify({"recommendation": main(place, UserDate, UserTime)})


def main(place, UserDate, UserTime):
    index = date_time(place, UserDate, UserTime)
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
    response = requests.get(
        f"https://api.weather.gov/gridpoints/{office}/{gridX},{gridY}/forecast/hourly",
        headers=HEADERS,
    )
    o = response.json()
    return round(o["properties"]["periods"][index]["dewpoint"]["value"], 2)


def airtemp(index, place):
    office, gridX, gridY = getlocation(place)
    response = requests.get(
        f"https://api.weather.gov/gridpoints/{office}/{gridX},{gridY}/forecast/hourly",
        headers=HEADERS,
    )
    o = response.json()
    return o["properties"]["periods"][index]["temperature"]


def snowtemp(air, dew):
    return air - ((air - dew) / 3)


def temp(index, place):
    x = dewtemp(index, place)
    y = (airtemp(index, place) - 32) * 5 / 9
    return round(snowtemp(y, x))


def date_time(place, UserDate, UserTime):
    office, gridX, gridY = getlocation(place)
    response = requests.get(
        f"https://api.weather.gov/gridpoints/{office}/{gridX},{gridY}/forecast/hourly",
        headers=HEADERS,
    )
    o = response.json()
    for i in range(len(o["properties"]["periods"])):
        startTime = o["properties"]["periods"][i]["startTime"]
        date, time = startTime.split("T")
        time = time[:5]
        if date == UserDate and time == UserTime:
            return i
    return 0


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
