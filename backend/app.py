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
    recommendation = []

    # Kick wax (smaller/colder numbers must be on the left)
    if -30 <= t <= -12:
        recommendation.append("Kick: Toko X-Cold")
    if -19.5 <= t <= -11.5:
        recommendation.append("Kick: Swix V20 Green")
    if -9.5 <= t <= -7.5:
        recommendation.append("Kick: Toko Blue")
    if -29.5 <= t <= -13.5:
        recommendation.append("Kick: Swix V05 Polar")
    if -10 <= t <= -2:
        recommendation.append("Kick: Toko Red")
    if -11.5 <= t <= -2.5:
        recommendation.append("Kick: Swix Blue Extra V40")
    if -6.5 <= t <= -2.5:
        recommendation.append("Kick: Swix V45 Violet Special")
    if -2.5 <= t <= -1.5:
        recommendation.append("Kick: Swix V55 Red Special or Klister")
    if -1.5 <= t <= 1.5:
        recommendation.append("Kick: Swix V60 Red Silver or Klister")

    # Glide wax
    if -30 <= t <= 0:
        recommendation.append("Glide: Toko Black")
    if -19.5 <= t <= -11.5:
        recommendation.append("Glide: Swix Turquoise")
    if -24 <= t <= -12:
        recommendation.append("Glide: Toko Blue")
    if -13.5 <= t <= -7.5:
        recommendation.append("Glide: Swix Blue")
    if -16 <= t <= 0:
        recommendation.append("Glide: Toko Red")
    if -9.5 <= t <= -3.5:
        recommendation.append("Glide: Swix Purple")
    if -6 <= t <= 0:
        recommendation.append("Glide: Toko Yellow")
    if -5.5 <= t <= 2.5:
        recommendation.append("Glide: Swix Red")
    if -1.5 <= t <= 8.5:
        recommendation.append("Glide: Swix Yellow")

    if not recommendation:
        return f"No specific wax matched for {t}°C"

    # Joins the list into a single comma-separated string to match your original API format
    return ", ".join(recommendation)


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
