package com.cfs.weatherapp.service;

import com.cfs.weatherapp.dto.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.List;

@Service
public class WeatherService {

    @Value("${weather.api.key}")
    private String apiKey;

    @Value("${weather.api.url}")
    private String apiUrl;

    @Value("${weather.api.forecast.url}")
    private String apiForecastUrl;

    private RestTemplate template = new RestTemplate();





    public WeatherResponse getData(String city){

        String url = apiUrl+ "?key=" + apiKey  + "&q=" + city;
        Root response = template.getForObject(url, Root.class);

        WeatherResponse weatherResponse = new WeatherResponse();
//        String c=response.getLocation().name;
//        String re=response.getLocation().region;
//        String co=response.getLocation().country;

        weatherResponse.setCity(response.getLocation().name);
        weatherResponse.setCountry(response.getLocation().country);
        weatherResponse.setRegion(response.getLocation().region);


        String condition = response.getCurrent().getCondition().getText();
        weatherResponse.setCondition(condition);

        Double temp = response.getCurrent().getTemp_c();
        weatherResponse.setTemperature(temp);

        return weatherResponse;
    }

    public WeatherForecast getForecast(String city, int days){

        WeatherForecast forecast = new WeatherForecast();
        WeatherResponse weatherResponse = getData(city);


        WeatherForecast forecast2 = new WeatherForecast();

        forecast2.setWeatherResponse(weatherResponse);

        List<DayTemp> dayList = new ArrayList<>();

        String url = apiForecastUrl+ "?key=" + apiKey + "&q=" + city + "&days=" + days;
        Root apiResponse = template.getForObject(url, Root.class);

        Forecast f = apiResponse.getForecast();

        ArrayList<Forecastday> forecastdays = f.getForecastday();
        for(Forecastday day : forecastdays){
            DayTemp d = new DayTemp();
            d.setDate(day.getDate());
            d.setMinTemp(day.getDay().getMintemp_c());
            d.setAvgTemp(day.getDay().getAvgtemp_c());
            d.setMaxTemp(day.getDay().getMaxtemp_c());

            dayList.add(d);
        }

        forecast2.setDayTemp(dayList);
        return forecast2;
    }
}
