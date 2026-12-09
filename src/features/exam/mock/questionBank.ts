/**
 * Sample JAMB-style questions for building and testing the exam screens
 * before the backend's question responses are documented. Not shown once
 * the app talks to the real exam endpoints.
 */

/** [question, four options, index of the correct option, explanation] */
type BankEntry = [string, [string, string, string, string], number, string];

interface BankSubject {
  match: RegExp;
  questions: BankEntry[];
}

const BANK: BankSubject[] = [
  {
    match: /literature/i,
    questions: [
      [
        "A story in which characters and events stand for abstract ideas is called",
        ["an allegory", "a satire", "a farce", "an elegy"],
        0,
        "In an allegory, characters and events are symbols for wider ideas, as in Orwell's Animal Farm.",
      ],
      [
        "A fourteen-line poem with a fixed rhyme scheme is a",
        ["ballad", "sonnet", "limerick", "ode"],
        1,
        "A sonnet has fourteen lines, usually in iambic pentameter.",
      ],
      [
        "'The wind whispered through the trees' is an example of",
        ["simile", "hyperbole", "personification", "irony"],
        2,
        "Whispering is a human action given to the wind, which is personification.",
      ],
      [
        "The main character in a play or novel is the",
        ["antagonist", "narrator", "foil", "protagonist"],
        3,
        "The protagonist is the central character; the antagonist opposes them.",
      ],
    ],
  },
  {
    match: /english/i,
    questions: [
      [
        'Choose the option nearest in meaning to "arbitrary" as used in: The manager\'s decision was arbitrary.',
        ["random", "careful", "fair", "final"],
        0,
        "An arbitrary decision is based on chance or whim rather than reason, so it is random.",
      ],
      [
        'Choose the option opposite in meaning to "frugal".',
        ["thrifty", "wasteful", "careful", "modest"],
        1,
        "Frugal means sparing with money; its opposite is wasteful.",
      ],
      [
        "Neither the students nor the teacher ___ aware of the change.",
        ["were", "are", "was", "have been"],
        2,
        "With neither...nor, the verb agrees with the nearer subject. 'Teacher' is singular, so 'was'.",
      ],
      [
        "He is the man ___ car was stolen.",
        ["who", "whom", "whose", "which"],
        2,
        "'Whose' shows possession: the car belongs to the man.",
      ],
      [
        "Choose the correctly spelt word.",
        ["accommodate", "acommodate", "accomodate", "acomodate"],
        0,
        "Accommodate has a double c and a double m.",
      ],
      [
        "To bury the hatchet means to",
        ["hide a weapon", "make peace", "start a quarrel", "dig a grave"],
        1,
        "To bury the hatchet is to end a quarrel and make peace.",
      ],
    ],
  },
  {
    match: /math/i,
    questions: [
      [
        "Simplify 2³ × 2⁴ ÷ 2⁵.",
        ["2", "4", "8", "16"],
        1,
        "Add and subtract the powers: 3 + 4 − 5 = 2, and 2² = 4.",
      ],
      ["Solve 3x − 7 = 11.", ["4", "5", "6", "7"], 2, "3x = 18, so x = 6."],
      [
        "Find the mean of 4, 7, 9, 10 and 15.",
        ["7", "8", "9", "10"],
        2,
        "The sum is 45 and there are 5 numbers, so the mean is 45 ÷ 5 = 9.",
      ],
      [
        "Evaluate log₁₀ 1000.",
        ["2", "3", "10", "100"],
        1,
        "10³ = 1000, so log₁₀ 1000 = 3.",
      ],
      [
        "Find the simple interest on ₦5,000 at 4% per annum for 3 years.",
        ["₦200", "₦400", "₦600", "₦800"],
        2,
        "I = PRT/100 = 5000 × 4 × 3 ÷ 100 = ₦600.",
      ],
      [
        "Find the gradient of the line joining (1, 2) and (3, 8).",
        ["2", "3", "4", "6"],
        1,
        "Gradient = (8 − 2) ÷ (3 − 1) = 6 ÷ 2 = 3.",
      ],
    ],
  },
  {
    match: /physics/i,
    questions: [
      [
        "What is the SI unit of force?",
        ["Joule", "Watt", "Newton", "Pascal"],
        2,
        "Force is measured in newtons (N); 1 N = 1 kg·m/s².",
      ],
      [
        "A car accelerates uniformly from rest to 20 m/s in 5 s. Find its acceleration.",
        ["2 m/s²", "4 m/s²", "5 m/s²", "100 m/s²"],
        1,
        "a = (v − u) ÷ t = (20 − 0) ÷ 5 = 4 m/s².",
      ],
      [
        "Which of these is a vector quantity?",
        ["Mass", "Speed", "Displacement", "Energy"],
        2,
        "Displacement has both size and direction; the others have size only.",
      ],
      [
        "A device draws 2 A from a 12 V supply. What is its power?",
        ["6 W", "14 W", "24 W", "48 W"],
        2,
        "P = IV = 2 × 12 = 24 W.",
      ],
      [
        "The speed of light in a vacuum is about",
        ["3 × 10⁸ m/s", "3 × 10⁶ m/s", "3 × 10⁵ m/s", "340 m/s"],
        0,
        "Light travels at about 3 × 10⁸ m/s; 340 m/s is the speed of sound in air.",
      ],
      [
        "Two 6 Ω resistors are connected in parallel. Find the total resistance.",
        ["3 Ω", "6 Ω", "12 Ω", "36 Ω"],
        0,
        "1/R = 1/6 + 1/6 = 1/3, so R = 3 Ω.",
      ],
    ],
  },
  {
    match: /chemistry/i,
    questions: [
      [
        "What is the atomic number of carbon?",
        ["4", "6", "12", "14"],
        1,
        "Carbon has 6 protons. Its mass number is 12.",
      ],
      [
        "The pH of a neutral solution at 25 °C is",
        ["0", "1", "7", "14"],
        2,
        "Neutral solutions such as pure water have a pH of 7.",
      ],
      [
        "Which gas turns lime water milky?",
        ["Oxygen", "Hydrogen", "Carbon(IV) oxide", "Nitrogen"],
        2,
        "CO₂ reacts with lime water to form insoluble calcium carbonate.",
      ],
      [
        "The bond in sodium chloride is",
        ["covalent", "ionic", "metallic", "hydrogen"],
        1,
        "Sodium gives an electron to chlorine, forming Na⁺ and Cl⁻ ions.",
      ],
      [
        "How many moles are in 22 g of CO₂? (C = 12, O = 16)",
        ["0.25", "0.5", "1", "2"],
        1,
        "The molar mass of CO₂ is 44 g/mol, and 22 ÷ 44 = 0.5 mol.",
      ],
      [
        "Which of these is an alkali metal?",
        ["Calcium", "Potassium", "Aluminium", "Iron"],
        1,
        "Potassium is in Group 1, the alkali metals.",
      ],
    ],
  },
  {
    match: /biology/i,
    questions: [
      [
        "Which organelle is known as the powerhouse of the cell?",
        ["Nucleus", "Ribosome", "Mitochondrion", "Vacuole"],
        2,
        "Mitochondria release energy from food through respiration.",
      ],
      [
        "Blood vessels that carry blood away from the heart are",
        ["veins", "arteries", "capillaries", "venules"],
        1,
        "Arteries carry blood away from the heart; veins return it.",
      ],
      [
        "Photosynthesis takes place in the",
        ["chloroplast", "mitochondrion", "nucleus", "cell wall"],
        0,
        "Chloroplasts hold chlorophyll, which traps light energy.",
      ],
      [
        "A lack of vitamin C causes",
        ["rickets", "scurvy", "beriberi", "night blindness"],
        1,
        "Scurvy is caused by a lack of vitamin C; rickets by a lack of vitamin D.",
      ],
      [
        "The genotype of a carrier of the sickle cell trait is",
        ["AA", "AS", "SS", "AC"],
        1,
        "AS carriers have one normal and one sickle cell allele.",
      ],
      [
        "Which of these is a fungus?",
        ["Amoeba", "Mushroom", "Spirogyra", "Hydra"],
        1,
        "Mushrooms are fungi. Amoeba is a protozoan and Spirogyra is an alga.",
      ],
    ],
  },
  {
    match: /econom/i,
    questions: [
      [
        "Opportunity cost is best described as",
        [
          "the money cost of a good",
          "the next best alternative forgone",
          "the total cost of production",
          "the fixed cost of a firm",
        ],
        1,
        "Opportunity cost is the value of the next best alternative you give up.",
      ],
      [
        "If demand rises while supply stays the same, price will",
        ["fall", "rise", "stay the same", "become zero"],
        1,
        "Higher demand with the same supply pushes the price up.",
      ],
      [
        "Which of these is a factor of production?",
        ["Money", "Land", "Profit", "Tax"],
        1,
        "The factors of production are land, labour, capital and entrepreneurship.",
      ],
      [
        "Inflation is",
        [
          "a rise in the price of one good",
          "a persistent rise in the general price level",
          "a general fall in prices",
          "a rise in wages",
        ],
        1,
        "Inflation is a sustained rise in the general level of prices.",
      ],
      [
        "A market with only one seller is a",
        ["monopoly", "oligopoly", "perfect competition", "duopoly"],
        0,
        "A monopoly has a single seller of a product with no close substitute.",
      ],
    ],
  },
  {
    match: /government|civic/i,
    questions: [
      [
        "The federal legislature in Nigeria is called the",
        [
          "Senate",
          "National Assembly",
          "House of Assembly",
          "Federal Executive Council",
        ],
        1,
        "The National Assembly is made up of the Senate and the House of Representatives.",
      ],
      [
        "The theory of separation of powers is associated with",
        ["John Locke", "Montesquieu", "A. V. Dicey", "Karl Marx"],
        1,
        "Montesquieu set it out in The Spirit of the Laws (1748).",
      ],
      [
        "Nigeria became a republic in",
        ["1960", "1963", "1966", "1979"],
        1,
        "Nigeria became independent in 1960 and a republic on 1 October 1963.",
      ],
      [
        "A constitution that is difficult to amend is",
        ["flexible", "rigid", "unwritten", "unitary"],
        1,
        "A rigid constitution needs a special procedure to change it.",
      ],
      [
        "The concept of the rule of law was popularised by",
        ["A. V. Dicey", "Montesquieu", "Thomas Hobbes", "Rousseau"],
        0,
        "A. V. Dicey described the rule of law in 1885.",
      ],
    ],
  },
];

const LETTERS = ["a", "b", "c", "d"];

export interface BankQuestion {
  text: string;
  options: { key: string; text: string }[];
  correctAnswer: string;
  explanation: string;
}

function toQuestion([text, options, answer, explanation]: BankEntry) {
  return {
    text,
    options: options.map((option, index) => ({
      key: LETTERS[index],
      text: option,
    })),
    correctAnswer: LETTERS[answer],
    explanation,
  };
}

/** Sample questions for a subject, or placeholders when the bank has none. */
export function bankQuestionsFor(subject: string): BankQuestion[] {
  const entry = BANK.find(({ match }) => match.test(subject));
  if (entry) return entry.questions.map(toQuestion);

  return [1, 2, 3, 4].map((n) => ({
    text: `Sample ${subject} question ${n}. Real questions load once the exam endpoints are connected.`,
    options: LETTERS.map((key, index) => ({
      key,
      text: `Option ${key.toUpperCase()}${index === 0 ? " (correct)" : ""}`,
    })),
    correctAnswer: "a",
    explanation: "This is a placeholder question from the app's sample data.",
  }));
}
