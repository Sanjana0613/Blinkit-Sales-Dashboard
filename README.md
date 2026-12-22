# Blinkit Sales Analysis & Performance Dashboard

An interactive Power BI dashboard for exploring how grocery sales vary by product category, outlet location, outlet size, and store type. I built this dashboard for my Microsoft Elevate capstone to practice turning retail data into a report that makes comparisons easy.

## Repository Structure

```text
Blinkit-Sales-Dashboard/
├── Data/              # Source dataset info (Kaggle Blinkit Grocery Dataset)
├── PowerBI File/      # Interactive Power BI report (.pbix)
├── Report/            # Exported PDF report of the dashboard
└── README.md
```

## Open the Power BI report

- **Quick preview (no download needed):** [View the Dashboard Report (PDF)](https://github.com/Sanjana0613/Blinkit-Sales-Dashboard/blob/main/Report/Blinkit-Sales-Dashboard.pdf)
- **Interactive file:** [Download the Power BI file (.pbix)](https://github.com/Sanjana0613/Blinkit-Sales-Dashboard/raw/refs/heads/main/PowerBI%20File/Blinkit-Sales-Analysis.pbix) and open it in Power BI Desktop. Use the outlet location, outlet size, and item type slicers to explore how the dashboard changes.

## What I built

- **Data preparation with Power Query.** Cleaned inconsistent values, handled missing values, and corrected data types before building the report.
- **KPI measures with DAX.** Created measures for total sales, average sales, total items, and average rating. The cards update when viewers change the report filters.
- **Interactive report in Power BI Desktop.** Added slicers for outlet location, outlet size, and item type. The charts compare sales across outlets and product categories and show how aggregated product visibility and sales vary together.

## What the dashboard shows

| KPI | All data |
| --- | ---: |
| Total sales | 1.20M |
| Average sales | 140.99 |
| Total items | 8,523 |
| Average rating | 3.92 |

- **Outlet location.** Tier 3 had the highest total sales, at about 472K.
- **Outlet size.** Medium outlets led sales by size, at about 508K.
- **Product category.** Fruits and Vegetables and Snack Foods were the top two categories by total sales, at about 178K and 175K.

## Dataset

The project uses the [Blinkit Grocery Dataset on Kaggle](https://www.kaggle.com/datasets/arunkumaroraon/blinkit-grocery-dataset). The figures above describe that dataset, and the exported PDF shows the full dataset before any slicers are applied.
