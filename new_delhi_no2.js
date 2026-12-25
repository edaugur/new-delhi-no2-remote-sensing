
// =====================================================
// NEW DELHI - TROPOSPHERIC NO2 SPATIAL ANALYSIS
// Sentinel-5P TROPOMI | November 2023
// Google Earth Engine
// =====================================================

// 1. STUDY AREA
var delhi = ee.FeatureCollection(
  "projects/sat-io/open-datasets/geoboundaries/CGAZ_ADM1"
).filter(ee.Filter.eq('shapeName', 'Delhi'));


// 2. SENTINEL-5P NO2 DATA
var no2Collection = ee.ImageCollection(
  "COPERNICUS/S5P/NRTI/L3_NO2"
)
.filterBounds(delhi)
.filterDate('2023-11-01', '2023-12-01');


// 3. CLOUD QUALITY FILTER
// Keep pixels with cloud fraction <= 0.30
var no2Filtered = no2Collection.map(function(image) {
  var cloudMask = image.select('cloud_fraction').lte(0.30);

  return image
    .updateMask(cloudMask)
    .select('tropospheric_NO2_column_number_density');
});


// 4. MONTHLY MEAN
var no2Mean = no2Filtered
  .mean()
  .clip(delhi);


// 5. VISUALIZATION
var no2Vis = {
  min: 0,
  max: 0.00022,
  palette: ['white', 'blue', 'green', 'orange', 'red']
};


// 6. MAP DISPLAY
Map.centerObject(delhi, 9);

Map.addLayer(
  no2Mean,
  no2Vis,
  'Sentinel-5P NO2 - November 2023'
);


// 7. BOUNDARY
Map.addLayer(
  delhi.style({
    color: 'black',
    fillColor: '00000000',
    width: 2
  }),
  {},
  'New Delhi Boundary'
);


// 8. DATA INFORMATION
print('Study Area:', delhi);
print('Original Image Collection:', no2Collection);
print('Number of Images:', no2Collection.size());
print('Cloud-filtered Collection:', no2Filtered);
print('Monthly Mean NO2:', no2Mean);


// 9. STATISTICS
var no2Stats = no2Mean.reduceRegion({
  reducer: ee.Reducer.minMax(),
  geometry: delhi.geometry(),
  scale: 1000,
  maxPixels: 1e9
});

print('NO2 Minimum and Maximum:', no2Stats);


// 10. LEGEND
var legend = ui.Panel({
  style: {
    position: 'bottom-left',
    padding: '8px 15px'
  }
});

legend.add(ui.Label({
  value: 'NO2 Concentration (mol/m²)',
  style: {
    fontWeight: 'bold',
    fontSize: '14px'
  }
}));

var colors = ['white', 'blue', 'green', 'orange', 'red'];
var labels = ['Low', '', '', '', 'High'];

for (var i = 0; i < colors.length; i++) {
  var colorBox = ui.Label({
    style: {
      backgroundColor: colors[i],
      padding: '8px',
      margin: '0 5px 4px 0'
    }
  });

  var description = ui.Label({
    value: labels[i],
    style: {margin: '0 0 4px 6px'}
  });

  legend.add(ui.Panel({
    widgets: [colorBox, description],
    layout: ui.Panel.Layout.Flow('horizontal')
  }));
}

Map.add(legend);


// 11. MAP TITLE
var title = ui.Label({
  value: 'SPATIAL DISTRIBUTION OF NO2 OVER NEW DELHI',
  style: {
    position: 'top-center',
    fontWeight: 'bold',
    fontSize: '18px',
    color: 'black',
    backgroundColor: 'white',
    padding: '8px'
  }
});

Map.add(title);


// 12. PROJECT INFORMATION
var info = ui.Panel({
  style: {
    position: 'bottom-right',
    padding: '8px',
    width: '230px'
  }
});

info.add(ui.Label({
  value: 'PROJECT INFORMATION',
  style: {
    fontWeight: 'bold',
    fontSize: '13px'
  }
}));

info.add(ui.Label('Study Area: New Delhi, India'));
info.add(ui.Label('Period: November 2023'));
info.add(ui.Label('Satellite: Sentinel-5P'));
info.add(ui.Label('Instrument: TROPOMI'));
info.add(ui.Label('Parameter: Tropospheric NO2'));
info.add(ui.Label('Cloud Filter: <= 0.30'));
info.add(ui.Label('Platform: Google Earth Engine'));

Map.add(info);
