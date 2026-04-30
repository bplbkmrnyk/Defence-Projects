import { MCQQuestion } from './paperStore';

const bank: Omit<MCQQuestion, 'id'>[] = [
  // Computer Science
  { subject: 'Computer Science', difficulty: 'easy', bloom: 'Remember', text: 'Which data structure uses LIFO?', options: ['Queue','Stack','Linked List','Array'], correctIndex: 1 },
  { subject: 'Computer Science', difficulty: 'easy', bloom: 'Remember', text: 'What does SQL stand for?', options: ['Structured Query Language','Simple Query Language','Sequential Query Language','Set Query Language'], correctIndex: 0 },
  { subject: 'Computer Science', difficulty: 'easy', bloom: 'Remember', text: 'Which keyword defines a function in Python?', options: ['func','define','def','function'], correctIndex: 2 },
  { subject: 'Computer Science', difficulty: 'medium', bloom: 'Understand', text: 'Time complexity of Binary Search on n elements?', options: ['O(n)','O(n²)','O(log n)','O(n log n)'], correctIndex: 2 },
  { subject: 'Computer Science', difficulty: 'medium', bloom: 'Understand', text: 'Which OSI layer handles end-to-end error recovery?', options: ['Network','Transport','Session','Data Link'], correctIndex: 1 },
  { subject: 'Computer Science', difficulty: 'medium', bloom: 'Apply', text: 'Which is NOT an OOP language?', options: ['C','Java','Python','C++'], correctIndex: 0 },
  { subject: 'Computer Science', difficulty: 'hard', bloom: 'Analyze', text: 'Which sorting algorithm has worst-case O(n log n)?', options: ['Bubble Sort','Quick Sort','Merge Sort','Insertion Sort'], correctIndex: 2 },
  { subject: 'Computer Science', difficulty: 'hard', bloom: 'Evaluate', text: 'What is a deadlock in OS?', options: ['CPU overload','Circular wait for resources','Memory leak','Disk failure'], correctIndex: 1 },
  { subject: 'Computer Science', difficulty: 'medium', bloom: 'Understand', text: 'HTTP stands for?', options: ['HyperText Transfer Protocol','High Text Transfer Protocol','HyperText Transport Program','Host Transfer Protocol'], correctIndex: 0 },
  { subject: 'Computer Science', difficulty: 'easy', bloom: 'Remember', text: 'Binary number for decimal 10?', options: ['1010','1100','1001','0110'], correctIndex: 0 },
  // Mathematics
  { subject: 'Mathematics', difficulty: 'easy', bloom: 'Remember', text: 'Value of π (pi) to 2 decimal places?', options: ['3.14','3.41','3.12','3.16'], correctIndex: 0 },
  { subject: 'Mathematics', difficulty: 'easy', bloom: 'Remember', text: 'Derivative of x² is?', options: ['x','2x','2','x²'], correctIndex: 1 },
  { subject: 'Mathematics', difficulty: 'medium', bloom: 'Apply', text: 'Roots of x²−5x+6=0?', options: ['2,3','1,6','−2,−3','3,4'], correctIndex: 0 },
  { subject: 'Mathematics', difficulty: 'medium', bloom: 'Understand', text: 'Sum of angles in a triangle?', options: ['90°','180°','270°','360°'], correctIndex: 1 },
  { subject: 'Mathematics', difficulty: 'hard', bloom: 'Analyze', text: '∫x dx = ?', options: ['x²','x²/2 + C','2x + C','x + C'], correctIndex: 1 },
  { subject: 'Mathematics', difficulty: 'hard', bloom: 'Evaluate', text: 'log₂(64) = ?', options: ['4','5','6','8'], correctIndex: 2 },
  { subject: 'Mathematics', difficulty: 'medium', bloom: 'Apply', text: 'Area of circle with radius 7?', options: ['154','144','149','164'], correctIndex: 0 },
  { subject: 'Mathematics', difficulty: 'easy', bloom: 'Remember', text: 'LCM of 4 and 6?', options: ['8','12','24','6'], correctIndex: 1 },
  // Physics
  { subject: 'Physics', difficulty: 'easy', bloom: 'Remember', text: 'SI unit of force?', options: ['Pascal','Joule','Newton','Watt'], correctIndex: 2 },
  { subject: 'Physics', difficulty: 'easy', bloom: 'Remember', text: 'Speed of light in vacuum?', options: ['3×10⁶ m/s','3×10⁸ m/s','3×10¹⁰ m/s','3×10⁴ m/s'], correctIndex: 1 },
  { subject: 'Physics', difficulty: 'medium', bloom: 'Understand', text: 'F=ma is which law?', options: ['1st Law','2nd Law','3rd Law','Law of Gravity'], correctIndex: 1 },
  { subject: 'Physics', difficulty: 'medium', bloom: 'Apply', text: 'KE of 2kg body at 3 m/s?', options: ['6 J','9 J','12 J','18 J'], correctIndex: 1 },
  { subject: 'Physics', difficulty: 'hard', bloom: 'Analyze', text: 'Which wave needs a medium?', options: ['Light','X-rays','Sound','Radio'], correctIndex: 2 },
  { subject: 'Physics', difficulty: 'hard', bloom: 'Evaluate', text: 'Ohm\'s Law relates?', options: ['V, I, R','F, m, a','P, V, T','E, m, c'], correctIndex: 0 },
  // Chemistry
  { subject: 'Chemistry', difficulty: 'easy', bloom: 'Remember', text: 'Atomic number of Carbon?', options: ['4','6','8','12'], correctIndex: 1 },
  { subject: 'Chemistry', difficulty: 'easy', bloom: 'Remember', text: 'Formula for water?', options: ['H₂O₂','HO','H₂O','H₃O'], correctIndex: 2 },
  { subject: 'Chemistry', difficulty: 'medium', bloom: 'Understand', text: 'pH of pure water?', options: ['0','7','10','14'], correctIndex: 1 },
  { subject: 'Chemistry', difficulty: 'medium', bloom: 'Apply', text: 'NaCl is what type of bond?', options: ['Covalent','Ionic','Metallic','Hydrogen'], correctIndex: 1 },
  { subject: 'Chemistry', difficulty: 'hard', bloom: 'Analyze', text: 'Avogadro\'s number?', options: ['6.022×10²³','6.022×10²²','3.14×10²³','9.8×10²³'], correctIndex: 0 },
  // Biology
  { subject: 'Biology', difficulty: 'easy', bloom: 'Remember', text: 'Powerhouse of the cell?', options: ['Nucleus','Ribosome','Mitochondria','Golgi body'], correctIndex: 2 },
  { subject: 'Biology', difficulty: 'easy', bloom: 'Remember', text: 'DNA stands for?', options: ['Deoxyribonucleic Acid','Deoxyribonaric Acid','Diribonucleic Acid','Deoxyribonic Acid'], correctIndex: 0 },
  { subject: 'Biology', difficulty: 'medium', bloom: 'Understand', text: 'Photosynthesis occurs in?', options: ['Mitochondria','Nucleus','Chloroplast','Vacuole'], correctIndex: 2 },
  { subject: 'Biology', difficulty: 'hard', bloom: 'Analyze', text: 'Mendel\'s law of segregation deals with?', options: ['Protein synthesis','Allele separation during gamete formation','DNA replication','Cell division'], correctIndex: 1 },
  // History
  { subject: 'History', difficulty: 'easy', bloom: 'Remember', text: 'Year of Indian Independence?', options: ['1945','1947','1950','1942'], correctIndex: 1 },
  { subject: 'History', difficulty: 'medium', bloom: 'Understand', text: 'World War II ended in?', options: ['1943','1944','1945','1946'], correctIndex: 2 },
  { subject: 'History', difficulty: 'hard', bloom: 'Analyze', text: 'Treaty of Versailles signed in?', options: ['1917','1918','1919','1920'], correctIndex: 2 },
  // Geography
  { subject: 'Geography', difficulty: 'easy', bloom: 'Remember', text: 'Largest continent by area?', options: ['Africa','North America','Asia','Europe'], correctIndex: 2 },
  { subject: 'Geography', difficulty: 'medium', bloom: 'Understand', text: 'River Amazon flows through?', options: ['Africa','Asia','South America','Australia'], correctIndex: 2 },
  // English
  { subject: 'English', difficulty: 'easy', bloom: 'Remember', text: 'Synonym of "Happy"?', options: ['Sad','Joyful','Angry','Tired'], correctIndex: 1 },
  { subject: 'English', difficulty: 'medium', bloom: 'Understand', text: 'Antonym of "Brave"?', options: ['Bold','Courageous','Cowardly','Daring'], correctIndex: 2 },
  // Economics
  { subject: 'Economics', difficulty: 'easy', bloom: 'Remember', text: 'GDP stands for?', options: ['Gross Domestic Product','General Domestic Product','Gross Demand Production','Global Domestic Product'], correctIndex: 0 },
  { subject: 'Economics', difficulty: 'medium', bloom: 'Understand', text: 'Law of demand states price ↑ demand?', options: ['Increases','Decreases','Stays same','Doubles'], correctIndex: 1 },
  // Political Science
  { subject: 'Political Science', difficulty: 'easy', bloom: 'Remember', text: 'How many articles in Indian Constitution (original)?', options: ['395','350','400','450'], correctIndex: 0 },
  { subject: 'Political Science', difficulty: 'medium', bloom: 'Understand', text: 'First PM of India?', options: ['Sardar Patel','B.R. Ambedkar','Jawaharlal Nehru','Rajendra Prasad'], correctIndex: 2 },
  // Accountancy
  { subject: 'Accountancy', difficulty: 'easy', bloom: 'Remember', text: 'Accounting equation?', options: ['Assets=Liabilities−Capital','Assets=Liabilities+Capital','Liabilities=Assets+Capital','Capital=Assets+Liabilities'], correctIndex: 1 },
  // Business Studies
  { subject: 'Business Studies', difficulty: 'easy', bloom: 'Remember', text: 'Full form of CEO?', options: ['Chief Executive Officer','Chief Economic Officer','Central Executive Officer','Corporate Executive Officer'], correctIndex: 0 },
];

export function getQuestionsForSubject(subject: string, count: number, difficulty: string): MCQQuestion[] {
  let pool = bank.filter(q => q.subject === subject);
  if (difficulty !== 'mixed') pool = pool.filter(q => q.difficulty === difficulty);
  if (pool.length === 0) pool = bank.filter(q => q.subject === subject); // fallback
  // Cycle if not enough questions in bank
  const result: MCQQuestion[] = [];
  for (let i = 0; i < count; i++) {
    result.push({ ...pool[i % pool.length], id: i + 1 });
  }
  return result;
}
