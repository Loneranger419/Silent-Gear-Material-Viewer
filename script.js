let materialData = [];
let currentSort = {
    column: null,
    direction: 'asc'
};
let currentPage = 'full-table';
let typeSort = {
    column: null,
    direction: 'asc'
};
let filteredTypeData = [];

// Load JSON data
async function loadData() {
    try {
        const response = await fetch('material_export.json');
        if (!response.ok) {
            throw new Error('Failed to load data');
        }
        materialData = await response.json();
        initializeTypes();
        switchPage('full-table');
    } catch (error) {
        console.error('Error loading data:', error);
        document.getElementById('tableBody').innerHTML = 
            '<tr><td colspan="100" class="empty">Error loading data. Please ensure material_export.json is in the same directory.</td></tr>';
        document.getElementById('recordCount').textContent = 'Error loading data';
    }
}

// Initialize type dropdown
function initializeTypes() {
    const types = new Set();
    materialData.forEach(item => {
        if (item.Type) {
            types.add(item.Type);
        }
    });
    
    const typeSelect = document.getElementById('typeSelect');
    const sortedTypes = Array.from(types).sort();
    
    sortedTypes.forEach(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        typeSelect.appendChild(option);
    });
    
    typeSelect.addEventListener('change', handleTypeChange);
}

// Handle type selection change
function handleTypeChange() {
    const selectedType = document.getElementById('typeSelect').value;
    if (selectedType) {
        displayTypeView(selectedType);
    } else {
        clearTypeView();
    }
}

// Switch between pages
function switchPage(pageName) {
    currentPage = pageName;
    
    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === pageName);
    });
    
    // Update page views
    document.getElementById('fullTableView').classList.toggle('active', pageName === 'full-table');
    document.getElementById('typeFilterView').classList.toggle('active', pageName === 'type-filter');
    
    // Load appropriate view
    if (pageName === 'full-table') {
        displayData();
        updateRecordCount();
    } else {
        clearTypeView();
    }
}

// Initialize page navigation
function initializeNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            switchPage(btn.dataset.page);
        });
    });
}

// Get all unique column headers from the data
function getColumns(dataToUse = materialData) {
    const columns = new Set();
    dataToUse.forEach(row => {
        Object.keys(row).forEach(key => columns.add(key));
    });
    const columnArray = Array.from(columns);
    
    // Sort alphabetically
    columnArray.sort();
    
    // Move "Name" to the first position if it exists
    const nameIndex = columnArray.indexOf('Name');
    if (nameIndex > -1) {
        columnArray.splice(nameIndex, 1);
        columnArray.unshift('Name');
    }
    
    return columnArray;
}

// Get columns that have populated data
function getPopulatedColumns(data) {
    if (data.length === 0) return [];
    
    const columnMap = new Map();
    
    // Check each row for each column
    data.forEach(row => {
        Object.keys(row).forEach(key => {
            if (row[key] && row[key].toString().trim()) {
                if (!columnMap.has(key)) {
                    columnMap.set(key, true);
                }
            }
        });
    });
    
    const columns = Array.from(columnMap.keys());
    columns.sort();
    
    // Move "Name" to the first position if it exists
    const nameIndex = columns.indexOf('Name');
    if (nameIndex > -1) {
        columns.splice(nameIndex, 1);
        columns.unshift('Name');
    }
    
    return columns;
}

// Display data in table (Full Table view)
function displayData() {
    const columns = getColumns();
    const thead = document.getElementById('tableHead');
    const tbody = document.getElementById('tableBody');
    
    // Clear existing content
    thead.innerHTML = '';
    tbody.innerHTML = '';
    
    // Create header row
    const headerRow = document.createElement('tr');
    columns.forEach(column => {
        const th = document.createElement('th');
        th.textContent = column;
        th.className = 'sortable';
        th.addEventListener('click', () => sortTable(column));
        
        // Add sort indicator if this column is currently sorted
        if (currentSort.column === column) {
            th.classList.add(`sort-${currentSort.direction}`);
        }
        
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    
    // Create data rows
    materialData.forEach(row => {
        const tr = document.createElement('tr');
        columns.forEach(column => {
            const td = document.createElement('td');
            td.textContent = row[column] || '';
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
}

// Display type filtered view
function displayTypeView(type) {
    // Filter data by type
    filteredTypeData = materialData.filter(item => {
        return item.Type === type;
    });
    
    // Reset sort when changing type
    typeSort.column = null;
    typeSort.direction = 'asc';
    
    // Get only columns that have populated data
    const columns = getPopulatedColumns(filteredTypeData);
    
    const thead = document.getElementById('typeTableHead');
    const tbody = document.getElementById('typeTableBody');
    
    // Clear existing content
    thead.innerHTML = '';
    tbody.innerHTML = '';
    
    if (columns.length === 0) {
        tbody.innerHTML = '<tr><td colspan="100" class="empty">No data available for this type</td></tr>';
        document.getElementById('typeRecordCount').textContent = 'No records found';
        return;
    }
    
    // Create header row
    const headerRow = document.createElement('tr');
    columns.forEach(column => {
        const th = document.createElement('th');
        th.textContent = column;
        th.className = 'sortable';
        th.addEventListener('click', () => sortTypeTable(column));
        
        // Add sort indicator if this column is currently sorted
        if (typeSort.column === column) {
            th.classList.add(`sort-${typeSort.direction}`);
        }
        
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    
    // Create data rows
    filteredTypeData.forEach(row => {
        const tr = document.createElement('tr');
        columns.forEach(column => {
            const td = document.createElement('td');
            td.textContent = row[column] || '';
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
    
    // Update record count
    document.getElementById('typeRecordCount').textContent = 
        `Type: ${type} | Records: ${filteredTypeData.length.toLocaleString()}`;
}

// Clear type view
function clearTypeView() {
    document.getElementById('typeTableHead').innerHTML = '';
    document.getElementById('typeTableBody').innerHTML = '';
    document.getElementById('typeRecordCount').textContent = 'Select a type to view materials';
}

// Sort table by column (Full Table view)
function sortTable(column) {
    // Toggle sort direction if clicking the same column
    if (currentSort.column === column) {
        currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentSort.column = column;
        currentSort.direction = 'asc';
    }
    
    // Sort the data
    materialData.sort((a, b) => {
        const aValue = a[column] || '';
        const bValue = b[column] || '';
        
        // Try numeric comparison first
        const aNum = parseFloat(aValue);
        const bNum = parseFloat(bValue);
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
            return currentSort.direction === 'asc' ? aNum - bNum : bNum - aNum;
        }
        
        // String comparison
        const comparison = aValue.toString().localeCompare(bValue.toString());
        return currentSort.direction === 'asc' ? comparison : -comparison;
    });
    
    displayData();
}

// Sort type table by column
function sortTypeTable(column) {
    // Toggle sort direction if clicking the same column
    if (typeSort.column === column) {
        typeSort.direction = typeSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
        typeSort.column = column;
        typeSort.direction = 'asc';
    }
    
    // Sort the filtered data
    filteredTypeData.sort((a, b) => {
        const aValue = a[column] || '';
        const bValue = b[column] || '';
        
        // Try numeric comparison first
        const aNum = parseFloat(aValue);
        const bNum = parseFloat(bValue);
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
            return typeSort.direction === 'asc' ? aNum - bNum : bNum - aNum;
        }
        
        // String comparison
        const comparison = aValue.toString().localeCompare(bValue.toString());
        return typeSort.direction === 'asc' ? comparison : -comparison;
    });
    
    // Redisplay with sorted data
    const selectedType = document.getElementById('typeSelect').value;
    if (selectedType) {
        // Re-display without resetting sort (just update the table)
        const columns = getPopulatedColumns(filteredTypeData);
        const thead = document.getElementById('typeTableHead');
        const tbody = document.getElementById('typeTableBody');
        
        // Clear existing content
        thead.innerHTML = '';
        tbody.innerHTML = '';
        
        // Create header row
        const headerRow = document.createElement('tr');
        columns.forEach(col => {
            const th = document.createElement('th');
            th.textContent = col;
            th.className = 'sortable';
            th.addEventListener('click', () => sortTypeTable(col));
            
            // Add sort indicator if this column is currently sorted
            if (typeSort.column === col) {
                th.classList.add(`sort-${typeSort.direction}`);
            }
            
            headerRow.appendChild(th);
        });
        thead.appendChild(headerRow);
        
        // Create data rows with sorted data
        filteredTypeData.forEach(row => {
            const tr = document.createElement('tr');
            columns.forEach(col => {
                const td = document.createElement('td');
                td.textContent = row[col] || '';
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
    }
}

// Update record count (Full Table view)
function updateRecordCount() {
    const count = materialData.length;
    document.getElementById('recordCount').textContent = 
        `Total records: ${count.toLocaleString()}`;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    loadData();
});
