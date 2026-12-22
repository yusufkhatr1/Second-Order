# Second Order

An interactive dashboard for exploring how changes in trade, energy prices and immigration ripple through the US economy. Compare historical data, change assumptions and trace each result back to its source.

**[Download the offline dashboard](https://github.com/yusufkhatr1/Second-Order/raw/refs/heads/main/SecondOrder.html)** · [Data and methods](docs/README.md) · [Run the checks](docs/README.md#verification)

Save `SecondOrder.html` and open it in a browser. The charts and data are included in the file.

![Brent crude and US regular gasoline rose 41.84% and 48.69% from January to June 2022. Both ended December below January levels.](docs/energy.svg)

## Four questions to explore

### What happened to appliance prices after the 2018 washer tariffs?

From January to June 2018, the US laundry equipment price index rose **12.45%**, compared with **2.22%** for other appliances. Switch the starting month to December 2017 to see how the comparison changes. The two categories differ in more than tariff exposure, so the gap alone cannot establish a tariff effect.

[Explore the BLS data and calculations](investigations/washer/)

### Did consumers spend less as oil prices climbed?

From January to June 2022, Brent crude rose **41.84%** and inflation-adjusted US consumer spending rose **0.90%**. Spending also grew during the 2014–15 oil price collapse. Compare gasoline prices, headline and core inflation, and real spending month by month. The national totals can hide differences across households.

[Compare the two episodes](investigations/oil/)

### How did migration and rent burdens differ in two counties?

From 2021 through 2025, San Diego County lost more residents to domestic migration than it gained from abroad each year. Maricopa County saw net migration gains. Select a year to compare median rent burdens, survey margins and housing permits. The comparison cannot establish how migration affected rents.

[Explore the county sources and calculations](investigations/housing/)

### How much does the timing of immigration changes matter?

Try a reduction of 100 people in net immigration. With illustrative eligibility and participation shares of 80% and 62.5%, a one-time reduction yields **50 fewer labor force participants** in year five. Repeating it annually yields **250 fewer**. Edit either share to see how the result depends on the assumptions.

[Inspect the model](src/labor.js) · [Review the assumptions](docs/README.md#labor-force-scenario)

## Under the hood

The historical explorer covers labor force size, participation, unemployment and housing starts. Choose a time range, inspect monthly values or export the selected data as CSV.

The dashboard uses JavaScript and SVG. Node.js verifies the saved data and builds the offline file. An optional Ruby script refreshes the four explorer series from FRED. Historical investigations use separate saved extracts so their published comparisons remain reproducible.
