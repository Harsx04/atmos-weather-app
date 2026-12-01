package com.cfs.weatherapp.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DayTemp {

    private String date;
    private Double minTemp;
    private Double avgTemp;
    private Double maxTemp;
}
