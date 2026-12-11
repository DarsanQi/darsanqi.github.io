export const projects = [
  {
    name: 'Proxy Cat',
    category: 'Software',
    image: 'proxy-cat',
    alt: 'Buffy, the Proxy Cat wizard mascot, with a hand of playing cards',
    summary:
      'A multiplayer Magic tabletop for drafting cubes, testing decks, and playing with friends.',
    tags: ['Web app', 'Multiplayer'],
    detail:
      'I wanted our Magic nights to work online, from the first draft pick to the last turn. Proxy Cat keeps a group’s decks and cubes together, runs draft and sealed sessions, and synchronizes the table as players take turns. The server checks turn order and mana payments during play.',
    url: 'https://proxycat.avinav.ca',
    action: 'Open Proxy Cat',
  },
  {
    name: 'Project Alpha',
    category: 'Hardware',
    image: 'project-alpha',
    alt: 'The club-fair app’s mountainous terrain and starry sky beside its handheld ESP32 controller',
    summary: 'A handheld motion controller for a generative terrain display at a U of T club fair.',
    tags: ['ESP32', 'Firmware'],
    detail:
      'I built ESP32 firmware for the Creative Computing Association’s interactive display. It samples a gyroscope, five buttons, and a potentiometer, then sends the inputs over Wi-Fi so visitors can steer the terrain and change the scene.',
    url: 'https://github.com/UTCCA/club-fair-display-24',
    action: 'View source',
  },
  {
    name: '8-bit CPU',
    category: 'Hardware',
    image: 'eight-bit',
    alt: 'Discrete logic chips wired together on the breadboards of my 8-bit CPU',
    summary:
      'A custom instruction set brought to life with discrete logic chips and a lot of jumper wire.',
    tags: ['Digital logic', 'Logisim'],
    detail:
      'I designed the instruction set, register file, eight-operation ALU, and control state machine, then validated instruction behavior in Logisim. I assembled the processor with discrete logic ICs, added a 10 MHz clock, and designed its enclosure in Fusion 360.',
  },
  {
    name: 'Nios Orbit',
    category: 'Hardware',
    image: 'nios-orbit',
    alt: 'Illustrated rocket trajectories on a dark coordinate grid',
    summary: 'An interactive rocket trajectory simulator running on an FPGA development board.',
    tags: ['FPGA', 'C / Assembly'],
    detail:
      'For a computer organization course, I worked on a flight-path simulator for the Nios II processor on an Altera DE1-SoC. Players adjust launch parameters such as angle, mass, and gravity and see how the rocket’s trajectory changes.',
    url: 'https://github.com/DarsanQi/-nios-orbit',
    action: 'View source',
  },
  {
    name: 'Lazy Way',
    category: 'Software',
    image: 'lazy-way',
    alt: 'Street map in the Lazy Way mapping application',
    summary: 'A C++ map and route planner for finding a path through multiple deliveries.',
    tags: ['C++', 'GIS'],
    detail:
      'This mapping project combines street and intersection search, turn-by-turn directions, and a courier route optimizer. The optimizer starts with a greedy route and improves it using simulated annealing and 2-opt and 3-opt moves.',
  },
];

export const industry = [
  {
    organization: 'Synopsys',
    role: 'ASIC Verification and Methodology Engineer',
    type: 'PEY co-op',
    dates: 'May 2025 – Aug 2026',
    location: 'Markham, ON',
    summary:
      'Debugged PCIe Gen7 SerDes behavior across simulation and emulation and built tools for RTL verification teams.',
    detail:
      'I compared waveforms in VCS and ZeBu to isolate timing and calibration issues. I also expanded code-coverage runs from three RTL modules in one configuration to sixteen modules across six configurations.',
  },
  {
    organization: 'Pembina Pipeline Corporation',
    role: 'Business Applications Intern',
    type: 'Internship',
    dates: 'May – Aug 2024',
    location: 'Calgary, AB',
    summary:
      'Automated a monthly workload of 200–300 access-removal tickets and helped move production applications to the cloud.',
    detail:
      'I wrote Python tools for the applications team and supported the migration of production code to virtual machines with Azure DevOps pipelines.',
  },
  {
    organization: 'Pembina Pipeline Corporation',
    role: 'Advanced Analytics Intern',
    type: 'Internship',
    dates: 'May – Aug 2023',
    location: 'Calgary, AB',
    summary:
      'Validated more than 100,000 pipeline flow records for a project studying how to avoid peak electricity prices.',
    detail:
      'I used Python regression models to forecast flow rates and worked with SQL and Databricks to automate recurring data analysis.',
  },
];

export const university = [
  {
    organization: 'University of Toronto',
    role: 'NPU Memory Subsystem Verification',
    type: 'Capstone',
    dates: 'Jul 2026 – Present',
    location: 'Toronto, ON',
    summary:
      'Building a SystemVerilog/UVM testbench for the four clients sharing a neural processor’s high-bandwidth memory.',
    detail:
      'I built client agents and sequences, traced burst mismatches, and checked 384 reads across six channels in controller simulation.',
  },
  {
    organization: 'U of T Creative Computing Association',
    role: 'Hardware Lead',
    type: 'Student club',
    dates: 'Jun 2024 – May 2025',
    location: 'Toronto, ON',
    summary:
      'Led Arduino and ESP32 firmware work, soldered prototypes, and designed enclosures for interactive installations.',
    detail:
      'For Project Alpha, I brought a gyroscope, buttons, and a potentiometer together into a wireless controller for the club’s generative terrain display.',
  },
  {
    organization: 'University of Toronto',
    role: 'Engineering Communications Liaison',
    type: 'ESP II course',
    dates: 'Jan – May 2023',
    location: 'Toronto, ON',
    summary:
      'Coordinated a five-person design team and its client as we developed a knee-brace support solution.',
    detail:
      'I managed stakeholder communication, helped document the client’s requirements, and kept the team’s design work on schedule.',
  },
];
