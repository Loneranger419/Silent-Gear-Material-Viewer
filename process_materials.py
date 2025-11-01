#!/usr/bin/env python3
"""
Process Silent Gear material export data.

This script:
1. Converts TSV (Tab-Separated Values) file to JSON format
2. Combines parent/child items when all fields match (reduces color variants)
"""

import csv
import json
import os
from collections import defaultdict


def convert_tsv_to_json(input_file, output_file):
    """
    Convert a TSV file to JSON format.
    
    Args:
        input_file: Path to the input TSV file
        output_file: Path to the output JSON file
        
    Returns:
        List of material dictionaries
    """
    try:
        with open(input_file, 'r', encoding='utf-8') as tsv_file:
            # Read TSV with tab delimiter
            tsv_reader = csv.reader(tsv_file, delimiter='\t')
            
            # Get header row (first row)
            headers = next(tsv_reader)
            
            # Remove trailing empty columns from headers
            while headers and not headers[-1].strip():
                headers.pop()
            
            # Create list of dictionaries for each row
            data = []
            for row in tsv_reader:
                # Trim row to match header length (handle trailing tabs)
                row_data = row[:len(headers)] if len(row) > len(headers) else row
                
                # Pad row with empty strings if it's shorter than headers
                while len(row_data) < len(headers):
                    row_data.append('')
                
                # Create dictionary for this row (only include non-blank fields)
                row_dict = {}
                for i, header in enumerate(headers):
                    # Get value, default to empty string if index is out of range
                    value = row_data[i] if i < len(row_data) else ''
                    # Only add field if value is not blank (not empty or whitespace-only)
                    if value.strip():
                        row_dict[header] = value
                
                # Skip "Example" entries
                if row_dict.get('Name', '').strip() == 'Example':
                    continue
                
                data.append(row_dict)
        
        return data
        
    except FileNotFoundError:
        print(f"Error: Input file '{input_file}' not found.")
        return None
    except Exception as e:
        print(f"Error reading TSV file: {e}")
        return None


def get_data_key(item, exclude_fields=None):
    """
    Get a comparison key for an item, excluding specified fields.
    Returns a tuple of sorted key-value pairs without the excluded fields.
    
    Args:
        item: Material dictionary
        exclude_fields: List of field names to exclude from comparison
        
    Returns:
        Tuple of sorted key-value pairs
    """
    if exclude_fields is None:
        exclude_fields = ['Name', 'ID', 'Parent']
    
    key = {}
    for field, value in item.items():
        if field not in exclude_fields:
            key[field] = value
    return tuple(sorted(key.items()))


def combine_parents(data):
    """
    Combine child items with parent items when all fields match.
    
    Args:
        data: List of material dictionaries
        
    Returns:
        List of processed material dictionaries
    """
    # First pass: identify all parent names referenced by children
    parent_names = set()
    for item in data:
        parent = item.get('Parent', '').strip()
        if parent:
            parent_names.add(parent)
    
    # Second pass: group items
    parent_groups = defaultdict(list)  # (parent_name, type) -> [children]
    parent_items = {}  # (parent_name, type) -> parent_item
    items_without_parent = []
    
    for item in data:
        item_name = item.get('Name', '')
        item_type = item.get('Type', '')
        parent = item.get('Parent', '').strip()
        
        if parent:
            # This is a child item
            parent_key = (parent, item_type)
            parent_groups[parent_key].append(item)
        elif item_name in parent_names:
            # This is a parent item (Name matches a parent referenced by children)
            parent_key = (item_name, item_type)
            parent_items[parent_key] = item
        else:
            # Item has no parent and is not a parent itself
            items_without_parent.append(item)
    
    # Process each parent group
    combined_items = []
    processed_parent_keys = set()
    
    # First, handle items without parents
    combined_items.extend(items_without_parent)
    
    # Process parent groups
    for (parent_name, item_type), children in parent_groups.items():
        parent_key = (parent_name, item_type)
        
        # Check if parent item exists
        if parent_key not in parent_items:
            # No parent item found, keep all children
            combined_items.extend(children)
            continue
        
        parent_item = parent_items[parent_key]
        parent_data_key = get_data_key(parent_item)
        
        # Check if all children match the parent
        all_match = True
        for child in children:
            child_data_key = get_data_key(child)
            if child_data_key != parent_data_key:
                all_match = False
                break
        
        if all_match:
            # All children match parent, keep only parent
            processed_parent = parent_item.copy()
            combined_items.append(processed_parent)
            processed_parent_keys.add(parent_key)
        else:
            # Not all match, keep parent and all children
            processed_parent = parent_item.copy()
            combined_items.append(processed_parent)
            combined_items.extend(children)
            processed_parent_keys.add(parent_key)
    
    # Add any parent items that weren't processed (no children)
    for (parent_name, item_type), parent_item in parent_items.items():
        parent_key = (parent_name, item_type)
        if parent_key not in processed_parent_keys:
            combined_items.append(parent_item)
    
    return combined_items


def process_materials(tsv_file, json_file):
    """
    Process material export: convert TSV to JSON and combine parent/child items.
    
    Args:
        tsv_file: Path to input TSV file
        json_file: Path to output JSON file
    """
    print("=" * 60)
    print("Silent Gear Material Export Processor")
    print("=" * 60)
    print()
    
    # Step 1: Convert TSV to JSON
    print(f"Step 1: Converting {tsv_file} to JSON...")
    data = convert_tsv_to_json(tsv_file, json_file)
    
    if data is None:
        return False
    
    print(f"  [OK] Loaded {len(data)} items from TSV")
    
    # Step 2: Combine parent/child items
    print(f"Step 2: Combining parent/child items...")
    processed_data = combine_parents(data)
    
    reduction = len(data) - len(processed_data)
    print(f"  [OK] Processed to {len(processed_data)} items")
    if reduction > 0:
        print(f"  [OK] Reduced by {reduction} items")
    else:
        print(f"  [OK] No reduction (no matching parent/child items found)")
    
    # Step 3: Save JSON file
    print(f"Step 3: Saving to {json_file}...")
    try:
        with open(json_file, 'w', encoding='utf-8') as f:
            json.dump(processed_data, f, indent=2, ensure_ascii=False)
        
        print(f"  [OK] Successfully saved to {os.path.abspath(json_file)}")
        print()
        print("=" * 60)
        print("Processing complete!")
        print("=" * 60)
        return True
        
    except Exception as e:
        print(f"  [ERROR] Error saving JSON file: {e}")
        return False


if __name__ == "__main__":
    # Set input and output file names
    input_file = "material_export.tsv"
    output_file = "material_export.json"
    
    # Check if input file exists
    if not os.path.exists(input_file):
        print(f"Error: Input file '{input_file}' not found in current directory.")
        exit(1)
    
    # Process materials
    success = process_materials(input_file, output_file)
    
    if not success:
        exit(1)

