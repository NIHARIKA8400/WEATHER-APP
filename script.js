const apiKey = "95b1085df1a1d40dee55779354c90f76";

// Elements
const searchBtn = document.querySelector("button");
const cityInput = document.querySelector("input");
const locationBtn = document.getElementById("location-btn");

// Search Button
searchBtn.addEventListener("click", () => {
    getWeather(cityInput.value);
});

// Enter Key
cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        getWeather(cityInput.value);
    }
});

// Location Button
locationBtn.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(async (position) => {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.cod != 200) {
            alert("❌ Unable to get weather.");
            return;
        }

        updateWeatherUI(data);

    }, () => {
        alert("Please allow location access.");
    });
});

// Search Weather
async function getWeather(city) {

    if (city.trim() === "") {
        alert("Please enter a city name.");
        return;
    }
document.getElementById("loading").style.display = "block";
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.cod != 200) {
        alert("❌ City not found.");
        return;
    }
document.getElementById("loading").style.display = "none";
    updateWeatherUI(data);
}

// Update UI
function updateWeatherUI(data) {
    saveSearch(data.name);
    document.getElementById("loading").style.display = "none";

    document.getElementById("city").innerText = data.name;
    document.getElementById("current-location").innerText =
"📍 " + data.name + ", " + data.sys.country;

document.getElementById("coordinates").innerText =
`Latitude: ${data.coord.lat} | Longitude: ${data.coord.lon}`;

    document.getElementById("temperature").innerText =
        Math.round(data.main.temp) + "°C";

    document.getElementById("feels-like").innerText =
        "Feels Like: " + Math.round(data.main.feels_like) + "°C";

document.getElementById("min-max-temp").innerText =
    `⬆️ Max: ${Math.round(data.main.temp_max)}°C | ⬇️ Min: ${Math.round(data.main.temp_min)}°C`;
    
    document.getElementById("description").innerText =
        data.weather[0].description;

        const sunrise = new Date(data.sys.sunrise * 1000);

const sunset = new Date(data.sys.sunset * 1000);

document.getElementById("sunrise").innerText =
sunrise.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
});

document.getElementById("sunset").innerText =
sunset.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
});
    document.getElementById("humidity").innerText =
        data.main.humidity + "%";

    document.getElementById("wind").innerText =
        data.wind.speed + " km/h";
        document.getElementById("wind-direction").innerText =
getWindDirection(data.wind.deg);

document.getElementById("pressure").innerText =
data.main.pressure + " hPa";

document.getElementById("visibility").innerText =
(data.visibility / 1000).toFixed(1) + " km";

    document.getElementById("weather-icon").src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    changeBackground(data.weather[0].main);
    getForecast(data.name);
    getAirQuality(data.coord.lat, data.coord.lon);
}

// Background Change
function changeBackground(weather) {

    switch (weather) {

        case "Clear":
            document.body.style.background =
                "linear-gradient(135deg,#f6d365,#fda085)";
            break;

        case "Clouds":
            document.body.style.background =
                "linear-gradient(135deg,#bdc3c7,#2c3e50)";
            break;

        case "Rain":
        case "Drizzle":
            document.body.style.background =
                "linear-gradient(135deg,#4facfe,#00c6fb)";
            break;

        case "Snow":
            document.body.style.background =
                "linear-gradient(135deg,#e6dada,#274046)";
            break;

        case "Thunderstorm":
            document.body.style.background =
                "linear-gradient(135deg,#232526,#414345)";
            break;

        default:
            document.body.style.background =
                "linear-gradient(135deg,#4facfe,#00f2fe)";
    }
}
function getWindDirection(degree){

    const directions = [
        "N","NE","E","SE",
        "S","SW","W","NW"
    ];

    return directions[
        Math.round(degree / 45) % 8
    ];
}
function saveSearch(city) {

    let history = JSON.parse(localStorage.getItem("history")) || [];

    if (!history.includes(city)) {
        history.unshift(city);

        if (history.length > 5) {
            history.pop();
        }

        localStorage.setItem("history", JSON.stringify(history));
    }

    showHistory();
}

function showHistory() {
    const list = document.getElementById("history-list");
    list.innerHTML = "";

    const history = JSON.parse(localStorage.getItem("history")) || [];

    history.forEach(city => {

        const li = document.createElement("li");

        li.innerText = "📍 " + city;

        li.onclick = () => getWeather(city);

        list.appendChild(li);

    });

}
localStorage.removeItem("history");
showHistory();

async function getAirQuality(lat, lon){

    const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    const aqi = data.list[0].main.aqi;

    let text = "";

    switch(aqi){

        case 1:
            text = "🟢 Good";
            break;

        case 2:
            text = "🟡 Fair";
            break;

        case 3:
            text = "🟠 Moderate";
            break;

        case 4:
            text = "🔴 Poor";
            break;

        case 5:
            text = "🟣 Very Poor";
            break;
    }

    document.getElementById("aqi").innerText =
    "AQI: " + text;
}
// Automatically load current location weather
navigator.geolocation.getCurrentPosition(async (position) => {

    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    const response = await fetch(url);
    const data = await response.json();

    updateWeatherUI(data);

}, () => {
    // Agar location permission deny ho to default city
    getWeather("Lucknow");
});

async function getForecast(city) {
console.log("Forecast function started");
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    const response = await fetch(url);
    const data = await response.json();
console.log(data);
    const container = document.getElementById("forecast-container");
    container.innerHTML = "";

    // Har 24 ghante baad ka data (8 records = 24 hours)
    for (let i = 0; i < data.list.length; i += 8) {

        const item = data.list[i];

        const date = new Date(item.dt_txt);

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <h4>${day}</h4>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">
            <p>${Math.round(item.main.temp)}°C</p>
        `;

        container.appendChild(card);
    }
}
const themeBtn = document.getElementById("theme-btn");

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){
        themeBtn.innerText = "☀️";
    }else{
        themeBtn.innerText = "🌙";
    }

});
function updateDateTime(){

    const now = new Date();

    document.getElementById("current-date").innerText =
        now.toLocaleDateString("en-IN",{
            weekday:"short",
            day:"numeric",
            month:"short",
            year:"numeric"
        });

    document.getElementById("current-time").innerText =
        now.toLocaleTimeString("en-IN",{
            hour:"2-digit",
            minute:"2-digit",
            second:"2-digit"
        });

}

updateDateTime();

setInterval(updateDateTime,1000);