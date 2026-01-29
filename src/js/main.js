let countries = document.querySelector(".form-select");
let selectedDestination = document.getElementById("selected-destination");
let flag = document.querySelector(".selected-flag");
let selectedinfo = document.querySelector(".selected-info");
let clearBtn = document.getElementById("clear-selection-btn");
let globalsearch = document.getElementById("global-search-btn");

let dashboard = document.getElementById("dashboard-country-info");
let countryinfo = document.querySelector(".dashboard-country-header"); 
let localtime = document.querySelector(".dashboard-local-time"); 
let gridinfo = document.querySelector(".dashboard-country-grid");
let extras = document.querySelector(".dashboard-country-extras");
let maps = document.querySelector(".dashboard-country-actions");

let holidaysContent = document.getElementById("holidays-content");
let selectionBadge = document.querySelector("#holidays-selection .current-selection-badge");
let holidaysView = document.getElementById("holidays-view");
let holidaysNav = document.querySelector('[data-view="holidays"]');
let yearSelect = document.getElementById("global-year");

let dashboardNav = document.querySelector('[data-view="dashboard"]');

let weatherNav = document.querySelector('[data-view="weather"]');
let weatherView = document.getElementById("weather-view");
let weatherContent = document.getElementById("weather-content");

let citySelect = document.getElementById("global-city");

let selectedCode = "";
let selectedCountryName = "";

const Toast = Swal.mixin({
  toast: true,
  position: "bottom-end",
  showConfirmButton: false,
  showCloseButton: true,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => { toast.onmouseleave = Swal.resumeTimer; },
  customClass: { popup: 'swal-dark', title: 'swal-title', icon: 'swal-icon' }
});

selectedDestination.style.display = "none";
holidaysView.style.display = "none";
weatherView.style.display = "none";

async function getHolidays(year, countryCode, countryName) {
  let res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`);
  let data = await res.json();
  holidaysContent.innerHTML = "";
  selectionBadge.innerHTML = `
    <img src="https://flagcdn.com/w40/${countryCode.toLowerCase()}.png" class="selection-flag">
    <span>${countryName}</span>
    <span class="selection-year">${year}</span>
  `;
  data.forEach(holiday => {
    let dateObj = new Date(holiday.date);
    let day = dateObj.getDate();
    let month = dateObj.toLocaleString("en", { month: "short" });
    let weekDay = dateObj.toLocaleString("en", { weekday: "long" });
    holidaysContent.innerHTML += `
      <div class="holiday-card">
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${day}</span>
            <span class="month">${month}</span>
          </div>
          <button class="holiday-action-btn">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>
        <h3>${holiday.localName}</h3>
        <p class="holiday-name">${holiday.name}</p>
        <div class="holiday-card-footer">
          <span class="holiday-day-badge">
            <i class="fa-regular fa-calendar"></i> ${weekDay}
          </span>
          <span class="holiday-type-badge">${holiday.types[0] || "Public"}</span>
        </div>
      </div>
    `;
  });
}

async function getCountries() {
  let res = await fetch("https://date.nager.at/api/v3/AvailableCountries");
  let data = await res.json();
  data.forEach((country) => {
    countries.innerHTML += `<option value="${country.countryCode}">${country.name}</option>`;
  });

  countries.addEventListener("change", async function () {
    selectedCode = countries.value.toUpperCase();
    let index = countries.selectedIndex;
    selectedCountryName = data[index - 1].name;
    selectedDestination.style.display = "flex";

    let countryDataRes = await fetch(`https://restcountries.com/v3.1/alpha/${selectedCode}`);
    let countryData = await countryDataRes.json();
    let capitals = countryData[0].capital || ["Unknown"];

    citySelect.innerHTML = "";
    capitals.forEach(city => {
      citySelect.innerHTML += `<option value="${city}">${city}</option>`;
    });

    flag.innerHTML = `<img id="selected-country-flag" src="https://flagcdn.com/w80/${selectedCode.toLowerCase()}.png" alt="">`;

    selectedinfo.innerHTML = `
      <span class="selected-country-name">${selectedCountryName}</span>
      <span class="selected-city-name">• ${citySelect.value}</span>
    `;
  });

  clearBtn.addEventListener("click", function () {
    selectedDestination.style.display = "none";
    countries.selectedIndex = 0;
    citySelect.innerHTML = "";
    dashboard.style.display = "none";
    holidaysView.style.display = "none";
    weatherView.style.display = "none";
    countryinfo.innerHTML = "";
    selectedCode = "";
    selectedCountryName = "";
  });

  dashboard.style.display = "none";

  globalsearch.addEventListener("click", async function () {
    if (!selectedCode) {
      Toast.fire({ icon: "warning", title: "Please select a country first" });
      return;
    }

    dashboard.style.display = "block";
    holidaysView.style.display = "none";
    weatherView.style.display = "none";

    let res = await fetch(`https://restcountries.com/v3.1/alpha/${selectedCode}`);
    let data = await res.json();
    let country = data[0];

    countryinfo.innerHTML = `
      <img src="https://flagcdn.com/w80/${selectedCode.toLowerCase()}.png" alt="${country.name.common}" class="dashboard-country-flag">
      <div class="dashboard-country-title">
        <h3>${country.name.common}</h3>
        <p class="official-name">${country.name.official}</p>
        <span class="region">
          <i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion}
        </span>
      </div>
    `;

    localtime.innerHTML = `
      <div class="local-time-display">
        <i class="fa-solid fa-clock"></i>
        <span id="country-local-time">08:30:45 AM</span>
        <span class="local-time-zone">${country.timezones[0]}</span>
      </div>
    `;

    gridinfo.innerHTML = `
      <div class="dashboard-country-detail"><i class="fa-solid fa-building-columns"></i><span class="label">Capital</span><span class="value">${country.capital}</span></div>
      <div class="dashboard-country-detail"><i class="fa-solid fa-users"></i><span class="label">Population</span><span class="value">${country.population.toLocaleString()}</span></div>
      <div class="dashboard-country-detail"><i class="fa-solid fa-ruler-combined"></i><span class="label">Area</span><span class="value">${country.area.toLocaleString()} km²</span></div>
      <div class="dashboard-country-detail"><i class="fa-solid fa-globe"></i><span class="label">Continent</span><span class="value">${country.region}</span></div>
      <div class="dashboard-country-detail"><i class="fa-solid fa-phone"></i><span class="label">Calling Code</span><span class="value">${country.idd.root}${country.idd.suffixes[0]}</span></div>
      <div class="dashboard-country-detail"><i class="fa-solid fa-car"></i><span class="label">Driving Side</span><span class="value">${country.car.side}</span></div>
      <div class="dashboard-country-detail"><i class="fa-solid fa-calendar-week"></i><span class="label">Week Starts</span><span class="value">${country.startOfWeek}</span></div>
    `;

    extras.innerHTML = `
      <div class="dashboard-country-extra">
        <h4><i class="fa-solid fa-coins"></i> Currency</h4>
        <div class="extra-tags">
          <span class="extra-tag">
            ${country.currencies[Object.keys(country.currencies)[0]].name} (${Object.keys(country.currencies)[0]} ${country.currencies[Object.keys(country.currencies)[0]].symbol})
          </span>
        </div>
      </div>
      <div class="dashboard-country-extra">
        <h4><i class="fa-solid fa-language"></i> Languages</h4>
        <div class="extra-tags">
          <span class="extra-tag">${Object.values(country.languages || {}).join(", ") || "-"}</span>
        </div>
      </div>
      <div class="dashboard-country-extra">
        <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
        <div class="extra-tags">${(country.borders || []).map(b => `<span class="extra-tag border-tag">${b}</span>`).join("") || "-"}</div>
      </div>
    `;

    maps.innerHTML = `<a href="${country.maps.googleMaps}" target="_blank" class="btn-map-link"><i class="fa-solid fa-map"></i> View on Google Maps</a>`;
  });
}


async function getWeather(city) {
  dashboard.style.display = "none";
  holidaysView.style.display = "none";
  weatherView.style.display = "block";
  weatherContent.innerHTML = "Loading weather...";

  try {
    let geoRes = await fetch(`https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(city)}&format=json&limit=1`);
    let geoData = await geoRes.json();
    if (!geoData[0]) { weatherContent.innerHTML = "<p>Location not found</p>"; return; }

    let lat = geoData[0].lat;
    let lon = geoData[0].lon;

    let weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,sunrise,sunset&timezone=auto`);
    let weatherData = await weatherRes.json();
    let current = weatherData.current_weather;

    weatherContent.innerHTML = `
      <div class="weather-hero-card weather-sunny">
        <div class="weather-location"><i class="fa-solid fa-location-dot"></i><span>${city}</span></div>
        <div class="weather-hero-main">
          <div class="weather-hero-left">
            <div class="weather-hero-icon"><i class="fa-solid fa-sun"></i></div>
            <div class="weather-hero-temp"><span class="temp-value">${current.temperature}</span><span class="temp-unit">°C</span></div>
          </div>
        </div>
      </div>
    `;
  } catch(err) {
    weatherContent.innerHTML = "<p>Failed to fetch weather</p>";
    console.error(err);
  }
}

holidaysNav.addEventListener("click", function(e){
  e.preventDefault();
  if(!selectedCode){ Toast.fire({ icon:"warning", title:"Select country first" }); return;}
  holidaysView.style.display="block";
  dashboard.style.display="none";
  weatherView.style.display="none";
  getHolidays(yearSelect.value, selectedCode, selectedCountryName);
});

dashboardNav.addEventListener("click", function(e){
  e.preventDefault();
  if(!selectedCode){ Toast.fire({ icon:"warning", title:"Select country first" }); return;}
  dashboard.style.display="block";
  holidaysView.style.display="none";
  weatherView.style.display="none";
});

weatherNav.addEventListener("click", function(e){
  e.preventDefault();
  if(!selectedCode){ Toast.fire({ icon:"warning", title:"Select country first" }); return;}
  let city = citySelect.value;
  getWeather(city);
});

yearSelect.addEventListener("change", function(){
  if(selectedCode && holidaysView.style.display==="block"){
    getHolidays(yearSelect.value, selectedCode, selectedCountryName);
  }
});

getCountries();
