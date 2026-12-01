package com.cfs.weatherapp.dto;


import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class WeatherForecast {
    private WeatherResponse weatherResponse;

    private List<DayTemp> dayTemp;;

}
