from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

HEADERS = {"User-Agent": "SkiWaxApp (Sebcasbro@users.noreply.github.com)"}
URL = "https://api.weather.gov/gridpoints/BOU/31,75/forecast/hourly"


@app.route("/wax")
def wax():
    choice = request.args.get("time", "now").strip().lower()
    return jsonify({"recommendation": main(choice)})


def main(choice):
    if choice=="now":
        index=0
    elif choice=="tomorrow":
        index=24
    elif choice=="3 days":
        index=72
    elif choice=="nextweek":
        index=144
    elif choice=="later":
        index=1
    t = temp(index)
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


def temp(index):
    x = dewtemp(index)
    y = (airtemp(index) - 32) * 5 / 9
    return round(snowtemp(y, x))


def dewtemp(index):
    response = requests.get(URL, headers=HEADERS)
    o = response.json()
    return round(o["properties"]["periods"][index]["dewpoint"]["value"], 2)


def airtemp(index):
    response = requests.get(URL, headers=HEADERS)
    o = response.json()
    return o["properties"]["periods"][index]["temperature"]


def snowtemp(air, dew):
    return air - ((air - dew) / 3)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
