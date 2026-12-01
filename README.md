# Atmos — Full-Stack Weather App 🌤️

A responsive full-stack weather application built using Java, Spring Boot, HTML, CSS, and JavaScript. The application integrates with WeatherAPI to provide current weather information and seven-day weather forecasts.

## Features

- Search weather information by city
- Real-time current weather information
- Seven-day weather forecast
- Minimum, average, and maximum temperatures
- Dynamic SVG weather icons
- Responsive user interface
- Secure API key management using environment variables
- Third-party REST API integration

## Application Screenshots

### Celsius Mode — Chicago
![Chicago Weather](./screenshots/chicago-celsius.png)

### Fahrenheit Mode — Mequon
![Mequon Weather](./screenshots/mequon-fahrenheit.png)

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Java, Spring Boot |
| Frontend | HTML5, CSS3, JavaScript |
| API Integration | WeatherAPI, RestTemplate |
| Build Tool | Maven |
| API Testing | Postman |
| Version Control | Git, GitHub |

## Application Architecture

Browser → REST Controller → Service Layer → WeatherAPI

The backend handles external API communication and keeps the API key private. The frontend consumes the Spring Boot REST endpoints.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/weather/my/{city}` | Get current weather |
| GET | `/weather/forecast?city=mequon&days=7` | Get weather forecast |

## Getting Started

### Prerequisites

- Compatible Java JDK (developed using Java 26)
- IntelliJ IDEA or another Java IDE
- WeatherAPI account and API key

### Configuration

1. Clone this repository.
2. Obtain an API key from https://www.weatherapi.com/.
3. Configure an environment variable named `WEATHER_API_KEY` with your API key.
4. Run `WeatherAppApplication.java`.
5. Open http://localhost:8080 in your browser.

## Security

The WeatherAPI key is stored in an environment variable rather than hardcoded into the source code. Sensitive configuration and generated build files are excluded from version control.

