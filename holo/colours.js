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
export const colours = C;
/* metalness, roughness, opacity, own light */
export const STUFF = { m: [0.9, 0.3, 1, 0], p: [0.05, 0.42, 1, 0], x: [0, 0.95, 1, 0], t: [0, 0.5, 1, 0], g: [0, 0.08, 0.26, 0], w: [0.1, 0.12, 0.55, 0], q: [0.05, 0.35, 0.5, 0], e: [0, 0.5, 1, 0.75] };
