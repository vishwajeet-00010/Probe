export const fruits = [
  {
    name: "Strawberry",
    sky: "#ff94a9",
    ink: "#550e28",
    skin: "#f81845",
    word: 17,
    label: "Temperature logs",
    action:
      "Log a fridge reading and flag anything outside your kitchen’s limits.",
  },
  {
    name: "Orange",
    sky: "#ffac65",
    ink: "#542008",
    skin: "#ff7007",
    word: 23,
    label: "Deliveries",
    action: "Record the supplier, condition and temperature of each delivery.",
  },
  {
    name: "Kiwi",
    sky: "#b6ed66",
    ink: "#203f08",
    skin: "#78d522",
    word: 26,
    label: "Cleaning",
    action: "Assign cleaning tasks and see which checks are still open.",
  },
  {
    name: "Lemon",
    sky: "#ffda4c",
    ink: "#493306",
    skin: "#ffcb01",
    word: 24,
    label: "Corrective actions",
    action: "Keep the original reading and record what your team did next.",
  },
  {
    name: "Blueberry",
    sky: "#a9baff",
    ink: "#171b55",
    skin: "#4952ef",
    word: 19,
    label: "Reports",
    action: "Turn your team’s records into a dated PDF for an inspection.",
  },
  {
    name: "Pear",
    sky: "#8be2bf",
    ink: "#073f31",
    skin: "#80d92e",
    word: 27,
    label: "Team handover",
    action:
      "See who checked each item and what the next shift needs to follow up.",
  },
] as const;
export const cycle = (index: number) =>
  ((index % fruits.length) + fruits.length) % fruits.length;
export const day = [
  {
    time: "8 am",
    fruit: 1,
    question: "How did the delivery arrive?",
    title: "Check the delivery.",
    body: "The first crates arrive before service. Add the supplier, record a reading and note any damage while the driver is still there.",
  },
  {
    time: "11 am",
    fruit: 2,
    question: "Who cleaned the prep station?",
    title: "Check the cleaning list.",
    body: "The morning crew finishes prep. Tick off the surfaces they cleaned so the next shift can see what’s left.",
  },
  {
    time: "2 pm",
    fruit: 0,
    question: "Is the fridge running warm?",
    title: "Follow up on a reading.",
    body: "Log the temperature. If it falls outside the limits you set, Probe flags it so your team can record a corrective action.",
  },
  {
    time: "6 pm",
    fruit: 4,
    question: "What happened on this shift?",
    title: "Hand over the record.",
    body: "Review today’s checks and open issues. Choose a date range to make a report for your next inspection.",
  },
] as const;
export const teamwork = [
  [
    "Plan the round.",
    "Set up your equipment, checks and team in one workspace.",
  ],
  [
    "Share the checks.",
    "Your team logs deliveries, temperatures, cleaning and follow-ups as they happen.",
  ],
  [
    "Bring it together.",
    "Review the whole shift in one report, with each entry tied to the person who made it.",
  ],
];
export const questions = [
  [
    "What can I record in Probe?",
    "You can log temperatures, deliveries, cleaning checks and corrective actions. Set up the equipment and checklists your kitchen uses.",
  ],
  [
    "How do I play with the fruit?",
    "Tap to change fruit. Pull one away to make a mini, select it to swap it, then drag it back or press Merge. You can also focus the main fruit and press S to split it.",
  ],
  [
    "Can my team share a kitchen?",
    "Yes. Invite staff to your workspace and give each person a role. Each entry keeps a record of who made it.",
  ],
  [
    "Can I try it without an account?",
    "Yes. Open the kitchen demo to try a sample temperature check and create a sample report. The demo stays separate from your business records.",
  ],
  [
    "What can I show an inspector?",
    "Create a dated PDF of your records or share a read-only inspection link. You can set an expiry and revoke the link.",
  ],
  [
    "Can I still use paper logs?",
    "Yes. Open the free log generator or choose a printable template from the links below.",
  ],
];
