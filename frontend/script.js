const API_URL="https://skiwaxapp.onrender.com/wax"
let selectedPlace="SMR" // <-- added
function goToscreen2(place){ // <-- added place
  selectedPlace=place // <-- added
  document.getElementById("screen1").style.display="none";
  document.getElementById("screen2").style.display="block";
}
function goToscreen3(choice){
  document.getElementById("screen2").style.display="none";
  document.getElementById("screen3").style.display="block";
  doAction(choice);
}
async function doAction(choice){
  document.getElementById("Output").innerText="Loading..."
let response=await fetch(API_URL+"?time="+choice+"&place="+selectedPlace); // <-- added +"&place="+selectedPlace
let data=await response.json();
document.getElementById("Output").innerText="Wax needed: "+data.recommendation
}
