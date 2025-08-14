# AMPD Frontend

A Vue.js application for monitoring device carbon and fuel savings with visualization capabilities.

## Overview

AMPD Frontend is a web application built with Vue 3 that provides users with a dashboard to monitor and visualize carbon and fuel savings for connected devices. The application fetches data from an API, processes it, and displays it in user-friendly charts and statistics.

## Features

- View a list of connected devices
- Detailed device savings dashboard
- Visualization of carbon and fuel savings using ECharts
- Filter data by custom date ranges
- Responsive UI with Tailwind CSS
- Data validation using Zod schema

## Tech Stack

- **Vue 3**: Frontend framework with Composition API
- **TypeScript**: For type safety and better developer experience
- **Pinia**: State management
- **Vue Router**: Navigation and routing
- **Axios**: API requests
- **ECharts**: Data visualization
- **Tailwind CSS**: Styling
- **Vite**: Build tool and development server
- **Zod**: Schema validation

## Prerequisites

- Node.js (^20.19.0 or >=22.12.0)
- pnpm package manager

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd ampd-fe
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Create a `.env` file in the root directory with the following variables:  
**NOTE**: You can copy the `.env.sample` file to create your own `.env` file.
   ```
   VITE_API_URL=<your-api-url>
   ```

## Running the Application

### Development mode

```bash
pnpm dev
```

This will start the development server at `http://localhost:5173` (default Vite port).

### Build for production

```bash
pnpm build
```

### Preview production build

```bash
pnpm preview
```

### Type checking

```bash
pnpm type-check
```

### Linting

```bash
pnpm lint
```

## Project Structure

- `src/assets/`: Static assets like CSS
- `src/components/`: Reusable Vue components
- `src/pages/`: Page components used by the router
- `src/router/`: Vue Router configuration
- `src/schemas/`: Zod schemas for data validation
- `src/services/`: API service modules
- `src/stores/`: Pinia stores for state management

## Main Features Explained

### Device Listing
The application displays a list of devices fetched from the API. Users can click on a device to view detailed savings information.

### Savings Dashboard
The device savings component provides:
- Total and monthly carbon savings (in tonnes)
- Total and monthly fuel savings (in litres)
- Interactive date range selection
- Visualization of savings over time with ECharts

### Data Filtering
Users can filter the data by:
- Custom date range using the date picker
- Preset ranges (last 30 days, last 60 days, last year)
