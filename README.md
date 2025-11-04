# Silent Gear - Material Export Viewer

A web-based data viewer for Silent Gear material export data with conversion utilities and an interactive sorting/filtering interface.

**Note:** This project was developed and tested using material export data from the "All the Mods 10" mod pack. While it should work with other mod packs, some materials or configurations may differ.
[Here](https://loneranger419.github.io/Silent-Gear-Material-Viewer/) is what I generated from ATM10.

## Overview

This project provides tools to convert TSV (Tab-Separated Values) material export data into JSON format, combine redundant parent/child entries, and display the data through a modern web interface with sorting and filtering capabilities.

## Getting the Material Export File

To use this tool, you need to export the material data from Silent Gear in-game:

1. **In-game Export:**
   - Open the Silent Gear material screen/interface in-game
   - Look for an export button or option (typically found in the material information GUI)
   - Export the data as TSV format
   - Save the file as `material_export.tsv` in this project directory

2. **Alternative Method:**
   - Check the Silent Gear mod documentation or in-game help for the specific export command or method
   - The export typically creates a tab-separated values (TSV) file containing all material data

Once you have the `material_export.tsv` file, place it in the same directory as this project and proceed with the usage instructions below.

## Features

### Data Processing Script

- **Material Processor** - Converts TSV files to JSON format and combines parent/child items automatically
  - Omits blank fields for cleaner JSON
  - Combines matching parent/child items (reduces color variants like "Pink Wool", "Red Wool" to just "Wool")

### Web Interface

- **Full Table View** - View all materials with sortable columns
- **List by Type View** - Filter materials by type (Binding, Coating, Cord, Fletching, Grip, Jewelry Setting, Lining, Main, Tip Upgrade, Tool Rod)
- **Dynamic Column Display** - Category filter view shows only columns with populated data
- **Dark Theme** - Modern, easy-on-the-eyes dark color scheme
- **Sortable Tables** - Click any column header to sort (ascending/descending)
- **Responsive Design** - Scrollable tables for large datasets

## Files

### Data Files

- `material_export.tsv` - Source TSV file with material data
- `material_export.json` - Generated JSON file (created and processed by the material processor script)

### Processing Script

- `process_materials.py` - Combined Python script that converts TSV to JSON and combines parent/child items

### Web Interface

- `index.html` - Main HTML file for the web interface
- `style.css` - Dark theme styling
- `script.js` - JavaScript for data loading, filtering, and sorting

## Requirements

- **Python 3.x** - For running the data processing scripts
- **Modern web browser** - For viewing the web interface (Chrome, Firefox, Edge, Safari)

## Usage

### Processing Material Data

Run the material processor to convert TSV to JSON and combine parent/child items:

```bash
python process_materials.py
```

This single command will:
1. Convert `material_export.tsv` to JSON format (omitting blank fields)
2. Combine parent/child items when all fields match (reduces color variants)
3. Save the processed data to `material_export.json`

The script provides progress output showing each step and how many items were reduced.

### Using the Web Interface

1. Ensure `material_export.json` exists in the same directory (run `process_materials.py` if needed)
2. Open `index.html` in a web browser
3. Use the navigation tabs to switch between views:
   - **Full Table** - View all materials
   - **List by Type** - Filter by material type
4. Click column headers to sort by that column
5. In the Type filter view, select a type from the dropdown to filter materials

## Data Structure

The material export contains the following fields (columns vary by material type):

- **Pack** - Source pack/mod
- **Name** - Material name (always shown first)
- **Type** - Material type (Binding, Coating, Cord, etc.)
- **ID** - Unique identifier
- **Parent** - Parent material reference
- **Categories** - Material categories (comma-separated)
- **Additive** - Additive flag
- **Traits** - Material traits
- **Durability** - Durability value
- **Armor Durability** - Armor durability multiplier
- **Repair Efficiency** - Repair efficiency percentage
- **Repair Bonus** - Repair bonus percentage
- **Enchantment Value** - Enchantment value
- **Charging Value** - Charging value
- **Rarity** - Material rarity
- **Harvest Tier** - Harvest tier information
- **Harvest Speed** - Harvest speed
- **Block Reach** - Block reach distance
- **Attack Damage** - Attack damage value
- **Attack Speed** - Attack speed multiplier
- **Attack Reach** - Attack reach distance
- **Magic Damage** - Magic damage value
- **Ranged Damage** - Ranged damage value
- **Draw Speed** - Draw speed multiplier
- **Projectile Speed** - Projectile speed multiplier
- **Projectile Accuracy** - Projectile accuracy percentage
- **Armor** - Armor value
- **Armor Toughness** - Armor toughness value
- **Knockback Resistance** - Knockback resistance
- **Magic Armor** - Magic armor value

## Technical Details

### Material Processing

The `process_materials.py` script performs two operations in sequence:

**1. TSV to JSON Conversion:**
- Reads tab-separated values from the TSV file
- Creates an array of objects structure
- Omits blank/empty fields for cleaner JSON
- Filters out "Example" entries (test/dummy data)
- Maintains UTF-8 encoding support

**2. Parent/Child Combination:**
- Groups items by parent and type
- Compares all fields (except Name, ID, and Parent) between parent and children
- Removes children when they match the parent exactly
- Keeps all items when fields differ
- Automatically handles color variants and other redundant entries

### Web Interface

- Pure JavaScript (no frameworks required)
- Fetches data via `fetch()` API from `material_export.json`
- Client-side filtering and sorting
- Responsive table design with sticky headers
- Dynamic column display (only shows columns with data in filtered views)
- Dark theme with modern UI design

## Browser Compatibility

The web interface works in all modern browsers:

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

Requires JavaScript enabled.

## License

This project is provided as-is for use with Silent Gear material data.
