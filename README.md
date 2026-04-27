# مرشد (Murshid) - Accessible Indoor Navigation for Malls

An open-source indoor positioning system using geomagnetic fingerprinting for wheelchair users and visually impaired people to find elevators, accessible restrooms, and quiet rooms in large malls.

## 🎯 Purpose

The Mall of Arabia (Jeddah), The Avenues (Kuwait), Dubai Mall (largest in the world) are labyrinths. GPS fails indoors. Wheelchair users and visually impaired people struggle to find elevators, accessible restrooms, and quiet rooms.

## ✨ Features

- **Multiple Mall Support**: Dubai Mall, The Avenues Kuwait, Mall of Arabia, Abdali Amman
- **Point of Interest (POI) Database**: Restrooms, elevators, quiet rooms, entrances, shops
- **Route Calculation**: Simple pathfinding between POIs
- **Accessibility Options**: Wheelchair routes, elevator preference, quiet routes
- **Visual Map**: Canvas-based mall visualization
- **Distance Estimation**: Approximate walking distance and time
- **Route Instructions**: Step-by-step navigation guidance
- **POI Filtering**: Filter by type of amenity
- **RTL Interface**: Arabic right-to-left interface

## 🛠 Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Graphics**: HTML5 Canvas for map rendering
- **Storage**: Client-side data structure (ready for backend)
- **UI Framework**: Bootstrap 5
- **Font**: Amiri (Arabic typography)

## 🚀 Usage

### Running the Application

Simply open `index.html` in a modern web browser. No server required!

```bash
# Option 1: Direct file open
open index.html

# Option 2: Local server
python -m http.server 8000
# Then visit http://localhost:8000
```

### Using the Navigator

1. **Select Mall**: Choose from available malls
2. **Set Start Point**: Select your current location
3. **Set Destination**: Choose where you want to go
4. **Set Preferences**: Check accessibility options
5. **Calculate Route**: Click to get navigation instructions
6. **View Map**: See the route on the mall map
7. **Follow Instructions**: Follow step-by-step guidance

## 🌍 Target Regions

- All five countries
- Starting with Dubai Mall and Avenues Kuwait

## 🤝 Contributing

This project welcomes contributions from:
- Indoor mapping community (geomagnetic datasets)
- Android/iOS developers (sensor fusion algorithms)
- GIS volunteers (map their local malls)
- Accessibility experts (UX improvements)
- Navigation algorithm developers (advanced pathfinding)

## 📊 Supported Malls

### Dubai Mall (دبي مول)
- 8 POIs mapped
- Main entrance, restrooms, elevators, quiet room, shops

### The Avenues Kuwait (أفينيوز الكويت)
- 8 POIs mapped
- East and west entrances, accessible restrooms, central elevator

### Mall of Arabia Jeddah (مول العرب)
- 8 POIs mapped
- Main and back entrances, gold souq area

### Abdali Amman (عبدالي)
- 8 POIs mapped
- Main entrance, parking entrance, family facilities

## 🔮 Future Enhancements

- [ ] Real geomagnetic fingerprinting integration
- [ ] Magnetometer data recording
- [ ] Sensor fusion algorithms
- [ ] Real-time positioning
- [ ] Voice navigation for visually impaired
- [ ] Crowd-sourced mapping contributions
- [ ] Backend for map storage
- [ ] Mobile app with native sensors
- [ ] Integration with mall directories
- [ ] AR navigation overlay

## 📄 License

MIT License - Open source for accessibility

## 🔧 Technical Implementation

### Geomagnetic Fingerprinting

The system is architected for geomagnetic fingerprinting:
- Each location has unique magnetic signature
- No beacons or infrastructure required
- Works on any smartphone with magnetometer
- Volunteers walk paths to collect data
- Users are localized against collected maps

### Pathfinding

Current implementation uses simple Euclidean distance. Future versions will implement:
- A* algorithm for optimal paths
- Accessibility constraints
- Elevator/escalator routing
- Crowd density consideration
- Real-time updates

### Data Structure

Each mall contains:
- POI database with coordinates
- Accessibility information
- Magnetic fingerprint data (future)
- Navigation graph (future)

## 🎨 Customization

### Adding New Malls

To add a new mall, modify the `malls` object in `index.html`:

```javascript
newMall: {
    name: 'اسم المول',
    pois: [
        { id: 1, name: 'اسم النقطة', type: 'restroom', x: 100, y: 100 }
    ]
}
```

And update the mall selector.

### Adding New POI Types

Add new POI types to the type selector and color mapping:

```javascript
const colors = {
    'newType': '#color'
};
```

## ♿ Accessibility Features

- Wheelchair-accessible route options
- Elevator preference
- Quiet room locations
- High-contrast visual design
- Large touch targets
- Clear visual markers
- Arabic RTL interface

## 📱 Mobile Optimization

The interface is optimized for mobile:
- Responsive design
- Large touch targets
- Simple navigation
- Clear visual feedback
- Offline capability (future)

## 💡 Use Cases

- Wheelchair users finding accessible routes
- Visually impaired navigating large spaces
- Parents finding family restrooms
- Elderly finding elevators
- Anyone finding specific stores in large malls
- Emergency evacuation planning
