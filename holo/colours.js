// Colour and material of every part, for the views Concept, 3D design and Wireframe. Written as 'colour material'.
// m metal · p paint or plastic · x rough, like rock · t tissue · g glass · w water · q see-through cover · e gives light
const C = {
  climate: { Earth: '#2f7fc1 p', Land: '#4f9a48 x', Air: '#8cc8f5 g', 'Carbon dioxide': '#d1495b p' },
  tide: { Sea: '#2b8fc9 w', 'Tide gauge': '#f0ad12 p', Moon: '#b9bec6 x', Mooring: '#5d6673 m' },
  exo: { Star: '#ffb020 e', Corona: '#ff8c2b e', Orbit: '#8a94a3 p', Planet: '#2f7fc1 p', Telescope: '#aeb6c1 m' },
  gw: { Spacetime: '#5b6ee1 q', 'Black holes': '#15171c m' },
  seis: { 'Rock layers': '#b98a5e x', Fault: '#a03d2e q', Focus: '#e5383b e', Waves: '#e5383b g', Seismometer: '#1f6feb p', House: '#e3d2b3 p' },
  ecg: { Ventricles: '#c8323c q', Aorta: '#e05a4f t', 'Pulmonary artery': '#4a76c9 t', 'Vena cava': '#3559a8 t', 'Sinus node': '#ffc91f e', 'Conduction paths': '#ffc91f e', Electrodes: '#2da36a p' },
  ppg: { Finger: '#e8b08f q', Nail: '#f3cfc0 p', Clip: '#3b4a5e p', 'Red and infrared light': '#ff3b30 e', 'Light sensor': '#1f9d63 p', Artery: '#d62839 t' },
  eeg: { 'Left half': '#e9a8a2 t', 'Right half': '#df9790 t', Cerebellum: '#c97f7b t', 'Brain stem': '#e3b79a t', Electrodes: '#d4a72c m', Cables: '#2f6fde p' },
  emg: { Bones: '#efe3c8 x', Muscles: '#c2423f t', Electrodes: '#2f6fde p', Skin: '#eab898 g' },
  spike: { Dendrites: '#7a5bd0 t', 'Cell body': '#8e6fe0 q', Axon: '#7a5bd0 t', 'Insulating sheath': '#f0c95c t', 'Travelling spike': '#ff7a00 e', Electrode: '#8f99a6 m' },
  speech: { Stand: '#4b5563 m', 'Microphone body': '#2b3038 m', Grille: '#8f99a6 q', Membrane: '#d4a72c m', 'Sound waves': '#1f6feb e' },
  music: { Body: '#c8792f p', 'Sound hole': '#3d2412 p', Neck: '#6b3f1d p', Head: '#5a3416 p', Bridge: '#3d2412 p', Strings: '#c5ccd5 m', 'Sound waves': '#1f6feb e' },
  sonar: { Ship: '#c0392b p', 'Sea surface': '#3a9bd9 w', 'Sound beam': '#ff8f0f e', 'Sea floor': '#b3905a x', Whale: '#4b6f8f t' },
  machine: { 'Outer ring': '#a3acb8 m', 'Inner ring': '#8994a2 m', Balls: '#d9dfe6 m', Cage: '#c98b2b m', Shaft: '#6f7b8a m', Damage: '#e5383b e', Accelerometer: '#1f883d p' },
  bridge: { Deck: '#5e6875 p', Towers: '#c8452f p', Cables: '#c8452f p', Hangers: '#7a828e m', Sensors: '#1f883d e', Water: '#3a9bd9 w' },
  grid: { Pylons: '#7c8794 m', Insulators: '#8b4a2b p', Conductors: '#3d444d m', Current: '#ffab00 e', Ground: '#5f9450 x' },
  comms: { Mast: '#d0453a p', Dishes: '#b4c0cf p', 'Panel antennas': '#aeb6c1 p', 'Radio waves': '#1f6feb e', 'Equipment hut': '#8a9a7b p', Phone: '#22272e p' },
  radar: { 'Your car': '#1f6feb p', 'Car ahead': '#d0453a p', Windows: '#26364a g', Wheels: '#22272e p', 'Radar sensor': '#1f883d e', 'Radar waves': '#ff8f0f e', Road: '#8b929c x' },
  lidar: { Base: '#3d444d m', 'Turning head': '#2b3038 p', 'Laser beams': '#ff3b30 e', 'Measured points': '#1f6feb e' },
  ultra: { Probe: '#9fb0c4 p', Crystals: '#d4a72c m', 'Sound beams': '#58b0f0 g', 'Tissue layers': '#e39a8f q', Echo: '#ff7a00 e', 'Heart valve': '#c8323c t' },
  mri: { Magnet: '#8fa6c2 q', 'Gradient coils': '#c46a2b m', 'Receiver coil': '#1f6feb p', Table: '#a3acb8 p', Person: '#e0a282 t', 'Spinning protons': '#7a3fd0 e' },
  ct: { Gantry: '#8fa6c2 q', 'X-ray tube': '#d0453a p', Detector: '#1f883d p', 'X-ray fan': '#ffb400 e', Table: '#a3acb8 p', Person: '#e0a282 t' },
  nuclear: { Nucleus: '#d0453a p', 'Electron shells': '#1f6feb p', 'Gamma photon': '#b43fd0 e', Crystal: '#45bfa4 g', 'Flash of light': '#ffc91f e', 'Light amplifier': '#9fb0c4 q', Shield: '#7c8794 g' },
  chrom: { 'Glass column': '#8ec5e8 g', Packing: '#b9b09a p', 'Substance A': '#e0457b p', 'Substance B': '#7a3fd0 p', Detector: '#3d444d p', Flask: '#8ec5e8 g', Drops: '#e0457b p', Stand: '#7c8794 m' },
  qubit: { 'Cooling plates': '#d9a441 m', Posts: '#b5bdc8 m', 'Microwave lines': '#c46a2b m', 'Mixing chamber': '#d9a441 m', Chip: '#1f6feb p', 'Shield can': '#a3acb8 g' },
  imu: { 'Outer ring': '#1f6feb m', 'Middle ring': '#1f883d m', 'Inner ring': '#d0453a m', 'Gyro wheel': '#d9a441 m', Down: '#22272e p', Base: '#6f7b8a m' },
  finance: { 'Trading days': '#1f6feb p', Volume: '#b6c2d1 p', Price: '#d0453a p', 'Range of risk': '#ff8f0f p', Floor: '#c5ced9 g' },
  dna: { Backbone: '#1f6feb p', 'Base pairs': '#f0ad12 p', 'Every third base': '#d0453a p', 'Sliding window': '#1f883d p' },
  image: { Satellite: '#d9a441 m', 'Solar panels': '#1f4fa8 p', Ground: '#578f48 x', 'Scan line': '#ff3b30 e', View: '#58b0f0 g' }
};
Object.assign(C, {
  weather: { Cloud: '#dfe7f1 x', Sun: '#ffc91f e', Rain: '#2f8fe0 p', Mast: '#8a94a3 m', 'Wind cups': '#d0453a p' },
  pulsar: { 'Neutron star': '#cfe3ff e', 'Radio beams': '#58b0f0 g', 'Magnetic field': '#7a5bd0 p', 'Radio dish': '#d5dce6 p', 'Dish mount': '#8a94a3 m' },
  crops: { Field: '#8a6a45 x', 'Healthy plants': '#3f9a4a t', 'Sick plants': '#d9a441 t', Drone: '#3b4552 p', 'Camera view': '#58b0f0 g' },
  quiet: { 'Head band': '#3b4552 p', 'Ear cups': '#4b5563 p', Cushions: '#22272e t', 'Outer microphones': '#1f883d e', Loudspeakers: '#d4a72c m', 'Noise waves': '#d0453a g', 'Opposite waves': '#1f6feb e' },
  cell: { Membrane: '#7cc4b8 g', Nucleus: '#7a5bd0 t', Nucleolus: '#4b2f9a t', Mitochondria: '#e08a4f t', Vesicles: '#f0c95c t', 'Microscope lens': '#aeb6c1 m', Light: '#ffd23f g' },
  protein: { Helix: '#d0453a p', 'Oil-loving letters': '#f0ad12 p', 'Water-loving letters': '#58a6d8 p', Sheet: '#2f7fc1 p', Loops: '#8a94a3 p' },
  motor: { Stator: '#5f7fa8 p', Windings: '#c46a2b m', Rotor: '#aeb6c1 m', 'Broken bar': '#e5383b e', Shaft: '#7c8794 m', Foot: '#4b5563 p', 'Current clamp': '#1f883d p' },
  wind: { Tower: '#dfe5ec p', Nacelle: '#dfe5ec q', Blades: '#eef2f6 p', Gearbox: '#d9a441 m', Generator: '#5f7fa8 p', 'Vibration sensor': '#1f883d e', Ground: '#5f9450 x' },
  battery: { Can: '#1f883d q', 'Rolled layers': '#c46a2b m', Poles: '#c5ccd5 m', 'Lithium ions': '#1f6feb e', 'Meter leads': '#d0453a p', Meter: '#f0ad12 p' },
  pipe: { 'Water pipe': '#5f7fa8 q', Leak: '#2f8fe0 e', Sensors: '#1f883d p', 'Sound in the pipe': '#ff8f0f e', Street: '#6b737d x', Soil: '#a07a52 x' },
  gnss: { Earth: '#2f7fc1 p', Satellites: '#d9a441 m', 'Solar panels': '#1f4fa8 p', Orbits: '#8a94a3 p', 'Travel times': '#ff8f0f e', 'Radio signals': '#ffc91f e', Receiver: '#1f883d p' },
  fibre: { Jacket: '#f0ad12 p', 'Strength fibres': '#e3d2b3 t', Coating: '#1f6feb p', Glass: '#a8d8f5 g', Core: '#58b0f0 p', Break: '#e5383b e', 'Light pulse': '#ff3b30 e' },
  collider: { 'Magnet and muon chambers': '#d0453a p', Calorimeter: '#1f883d p', Tracker: '#aeb6c1 q', 'Beam pipe': '#7c8794 m', Collision: '#ffc91f e', Tracks: '#1f6feb p', Protons: '#ff8f0f e' },
  codec: { 'Picture blocks': '#5f7fa8 p', 'One block': '#f0ad12 p', 'Cosine patterns': '#45bfa4 p', 'Kept numbers': '#1f6feb p', 'Dropped numbers': '#9aa4b0 p', Path: '#8a94a3 p' },
  cyber: { Servers: '#3b4552 m', Computers: '#5f7fa8 p', Lines: '#8a94a3 p', Packets: '#1f6feb e', 'Hidden caller': '#e5383b p', 'Steady beat': '#ff8f0f e', Shield: '#58b0f0 g' },
  digits: { 'Written digit': '#1f6feb p', 'Empty pixels': '#c5ced9 p', Connections: '#9aa4b0 p', Neurons: '#f0ad12 p', Answers: '#c5ced9 p', 'The answer: 3': '#1f883d p', 'Last links': '#9aa4b0 p' },
  language: { Words: '#5f7fa8 p', 'Next word': '#1f883d p', Layers: '#8fa6c2 q', Attention: '#ff8f0f p', 'Links upward': '#9aa4b0 p', 'Likely words': '#1f6feb p' },
  recsys: { 'Known ratings': '#5f7fa8 p', 'Filled gaps': '#f0ad12 p', Table: '#c5ced9 p', People: '#8a94a3 p', Suggestion: '#d0453a p', 'Hidden tastes': '#7a5bd0 p' },
  robot: { Base: '#4b5563 m', Arm: '#f08a24 p', Joints: '#3b4552 m', Object: '#1f6feb p', Table: '#c5ced9 p', Camera: '#1f883d p', 'Reward so far': '#45bfa4 p' },
  drive: { Car: '#1f6feb p', Windows: '#26364a g', Wheels: '#22272e p', Road: '#6b737d x', 'Lane lines': '#ffffff p', 'Camera and lidar': '#1f883d p', 'Field of view': '#58b0f0 g', Pedestrian: '#e0a282 t', Cyclist: '#d0453a p', 'Found objects': '#ffc91f e' }
});
export const colours = C;
/* metalness, roughness, opacity, own light */
export const STUFF = { m: [0.9, 0.3, 1, 0], p: [0.05, 0.42, 1, 0], x: [0, 0.95, 1, 0], t: [0, 0.5, 1, 0], g: [0, 0.08, 0.26, 0], w: [0.1, 0.12, 0.55, 0], q: [0.05, 0.35, 0.5, 0], e: [0, 0.5, 1, 0.75] };
