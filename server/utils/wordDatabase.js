const wordDatabase = {
  places: [
    "Hospital", "Airport", "Library", "Stadium", "Museum", "Restaurant", "Casino",
    "Submarine", "Space Station", "Bank", "Prison", "School", "Supermarket", "Hotel",
    "Cinema", "Beach", "Mountain", "Desert", "Jungle", "Volcano", "Lighthouse",
    "Aquarium", "Zoo", "Theme Park", "Train Station", "Harbor", "Farm", "Monastery",
    "Pyramid", "Igloo", "Treehouse", "Dungeon", "Observatory", "Greenhouse", "Spa",
    "Ski Resort", "Circus", "Haunted House", "Cruise Ship", "Oil Rig"
  ],
  objects: [
    "Laptop", "Compass", "Telescope", "Microscope", "Guitar", "Piano", "Umbrella",
    "Parachute", "Submarine", "Bicycle", "Helicopter", "Clock", "Mirror", "Lantern",
    "Typewriter", "Camera", "Magnifying Glass", "Hourglass", "Thermometer", "Compass",
    "Kaleidoscope", "Suitcase", "Backpack", "Candle", "Anchor", "Rope", "Hammer",
    "Scissors", "Binoculars", "Flashlight", "Megaphone", "Trophy", "Medal", "Crown",
    "Shield", "Sword", "Bow and Arrow", "Map", "Treasure Chest", "Locket"
  ],
  animals: [
    "Lion", "Elephant", "Giraffe", "Penguin", "Dolphin", "Eagle", "Cobra", "Cheetah",
    "Gorilla", "Panda", "Kangaroo", "Octopus", "Chameleon", "Flamingo", "Peacock",
    "Crocodile", "Polar Bear", "Wolf", "Fox", "Owl", "Parrot", "Shark", "Whale",
    "Tiger", "Leopard", "Chimpanzee", "Zebra", "Rhino", "Hippo", "Jaguar",
    "Manta Ray", "Platypus", "Komodo Dragon", "Snow Leopard", "Red Panda",
    "Mantis Shrimp", "Electric Eel", "Axolotl", "Narwhal", "Quokka"
  ],
  jobs: [
    "Teacher", "Doctor", "Astronaut", "Chef", "Pilot", "Firefighter", "Architect",
    "Scientist", "Detective", "Magician", "Surgeon", "Journalist", "Photographer",
    "Archaeologist", "Diplomat", "Spy", "Hacker", "Engineer", "Lawyer", "Banker",
    "Translator", "Sculptor", "Conductor", "Sommelier", "Taxidermist", "Oceanographer",
    "Cryptographer", "Neuroscientist", "Volcanologist", "Mortician", "Locksmith",
    "Glassblower", "Falconer", "Cartographer", "Luthier", "Puppeteer", "Mime",
    "Acrobat", "Bomb Technician", "Lighthouse Keeper"
  ],
  food: [
    "Pizza", "Sushi", "Tacos", "Ramen", "Burger", "Steak", "Croissant", "Paella",
    "Fondue", "Caviar", "Truffle", "Lobster", "Falafel", "Kimchi", "Baklava",
    "Tiramisu", "Macarons", "Dumplings", "Churros", "Pho", "Biryani", "Shawarma",
    "Gelato", "Crepes", "Risotto", "Moussaka", "Peking Duck", "Tom Yum",
    "Jerk Chicken", "Borscht", "Escargot", "Rendang", "Pierogi", "Pad Thai",
    "Ceviche", "Goulash", "Mole", "Tagine", "Naan", "Empanada"
  ],
  technology: [
    "Laptop", "Smartphone", "Drone", "Robot", "Satellite", "Supercomputer", "VR Headset",
    "3D Printer", "Nuclear Reactor", "Solar Panel", "Wind Turbine", "Electric Car",
    "Smart Watch", "Tablet", "Webcam", "Router", "Server", "Quantum Computer",
    "Artificial Intelligence", "GPS", "Radar", "Sonar", "X-Ray Machine", "MRI Scanner",
    "Telescope", "Particle Accelerator", "Space Probe", "Submarine Cable", "Blockchain",
    "Hologram", "Exoskeleton", "Neural Interface", "Cryogenic Chamber", "Fusion Reactor",
    "Nanotechnology", "Biometric Scanner", "Self-Driving Car", "Space Elevator", "Time Capsule"
  ],
  sports: [
    "Football", "Basketball", "Tennis", "Swimming", "Boxing", "Skiing", "Surfing",
    "Rock Climbing", "Archery", "Fencing", "Polo", "Curling", "Bobsled", "Luge",
    "Skydiving", "Scuba Diving", "Paragliding", "Bungee Jumping", "Kayaking",
    "Horseback Riding", "Gymnastics", "Weightlifting", "Javelin", "Decathlon",
    "Triathlon", "Pentathlon", "Water Polo", "Ice Hockey", "Synchronized Swimming",
    "Sumo Wrestling", "Kendo", "Taekwondo", "Judo", "Capoeira", "Parkour",
    "Freediving", "Base Jumping", "Wingsuit Flying", "Cliff Diving"
  ],
  movies: [
    "Cinema", "Director", "Actor", "Screenplay", "Stunt Double", "Special Effects",
    "Documentary", "Animation", "Soundtrack", "Premiere", "Academy Awards", "Trailer",
    "Film Noir", "Western", "Blockbuster", "Indie Film", "Sequel", "Prequel",
    "Franchise", "Casting", "Montage", "Cliffhanger", "Plot Twist", "Flashback",
    "Voiceover", "Cinematography", "Set Design", "Costume Design", "Makeup Artist",
    "Greenscreen", "Motion Capture", "3D Film", "Silent Film", "Drive-In Theater",
    "Film Festival", "Box Office", "Critic", "Script", "Audition", "Screen Test"
  ]
};

const getAllWords = () => {
  return Object.values(wordDatabase).flat();
};

const getRandomWord = () => {
  const allWords = getAllWords();
  return allWords[Math.floor(Math.random() * allWords.length)];
};

const getRandomWordFromCategory = (category) => {
  const words = wordDatabase[category];
  if (!words) return getRandomWord();
  return words[Math.floor(Math.random() * words.length)];
};

module.exports = { wordDatabase, getAllWords, getRandomWord, getRandomWordFromCategory };
