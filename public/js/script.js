const socket = io();

// check is browser supports geolocation or not
if(navigator.geolocation){
    navigator.geolocation.watchPosition((position)=>{
        // taking latitude and longitude from position object
        const {latitude, longitude} = position.coords;
        console.log(`Latitude: ${latitude}, Longitude: ${longitude}`);

        // sending latitude and longitude to server using socket.emit
        socket.emit("send-location", {latitude,longitude});
    }, (error)=>{
        console.error("Error getting location: ", error);
    }, {    
        // setting options for better accuracy 
        enableHighAccuracy: true, //means
        maximumAge: 0, // do not use cached position (means get fresh position every time)
        timeout: 5000
    }
);

};

// Creating map using leaflet.js
// Initial view(co-ordinates) set to [0,0] with zoom level 10
const map = L.map('map').setView([0,0], 18); 

// Adding tile layer to map using OpenStreetMap tiles -> with this line of code actual map will be visible similar to google maps
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">Kshitiz Soni</a> contributors'
}).addTo(map);

const markers = {};

// Listening for location data from server side (index.js)
socket.on("receive-location", (data) =>{
    const {id, latitude, longitude} = data;

    // setting view to received location coordinates 
    map.setView([latitude, longitude]); 

    if(markers[id]){
        // if marker already exists, update its position to its new position 
        markers[id].setLatLng([latitude, longitude]);
    }else{
        // if marker does not exist, create a new marker at received location coordinates and add it to map
        markers[id] = L.marker([latitude, longitude]).addTo(map)
    }
});


// Listening for user disconnection event from server side (index.js)
socket.on("user-disconnected", (id) =>{
    // removing marker of disconnected user from map
    if(markers[id]){
        map.removeLayer(markers[id]);
        delete markers[id];
    }   
});