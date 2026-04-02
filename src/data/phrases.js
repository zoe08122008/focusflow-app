/*
 * Phrases Anti-Mélange pour enfants dys/TDAH
 * Format : { id, text, coloredWords:[{word, color, sound}], audioText, quiz:{question, correct, options} }
 */

export const PHRASES = [
  {
    id: 'ph001',
    text: 'Le chat BOIT du LAIT.',
    coloredWords: [
      { word: 'BOIT', color: '#ff9800', sound: 'b' },
      { word: 'LAIT', color: '#2196f3', sound: 'an' },
    ],
    audioText: 'Le chat boit du lait.',
    quiz: {
      question: 'Clique le mot ORANGE',
      correct: 'BOIT',
      options: ['CHAT', 'BOIT', 'LAIT'],
    },
  },
  {
    id: 'ph002',
    text: 'Le BÉBÉ DORT dans son lit.',
    coloredWords: [
      { word: 'BÉBÉ', color: '#4caf50', sound: 'b' },
      { word: 'DORT', color: '#f44336', sound: 'd' },
    ],
    audioText: 'Le bébé dort dans son lit.',
    quiz: {
      question: 'Quel mot commence par D ?',
      correct: 'DORT',
      options: ['BÉBÉ', 'DORT', 'LIT'],
    },
  },
  {
    id: 'ph003',
    text: 'Le BATEAU PASSE sous le PONT.',
    coloredWords: [
      { word: 'BATEAU', color: '#4caf50', sound: 'b' },
      { word: 'PASSE',  color: '#9c27b0', sound: 'p' },
      { word: 'PONT',   color: '#2196f3', sound: 'on' },
    ],
    audioText: 'Le bateau passe sous le pont.',
    quiz: {
      question: 'Clique le mot VIOLET',
      correct: 'PASSE',
      options: ['BATEAU', 'PASSE', 'PONT'],
    },
  },
  {
    id: 'ph004',
    text: 'Papa DONNE du PAIN au POUSSIN.',
    coloredWords: [
      { word: 'DONNE', color: '#f44336', sound: 'd' },
      { word: 'PAIN',  color: '#ff9800', sound: 'an' },
      { word: 'POUSSIN', color: '#9c27b0', sound: 'p' },
    ],
    audioText: 'Papa donne du pain au poussin.',
    quiz: {
      question: 'Quel mot contient le son AN ?',
      correct: 'PAIN',
      options: ['DONNE', 'PAIN', 'POUSSIN'],
    },
  },
  {
    id: 'ph005',
    text: 'Le LOUP BOIT dans la mare.',
    coloredWords: [
      { word: 'LOUP', color: '#ffeb3b', sound: 'ou' },
      { word: 'BOIT', color: '#ff9800', sound: 'b' },
    ],
    audioText: 'Le loup boit dans la mare.',
    quiz: {
      question: 'Clique le mot JAUNE',
      correct: 'LOUP',
      options: ['LOUP', 'BOIT', 'MARE'],
    },
  },
  {
    id: 'ph006',
    text: 'La POULE POND un œuf sous le TOIT.',
    coloredWords: [
      { word: 'POULE', color: '#9c27b0', sound: 'p' },
      { word: 'POND',  color: '#9c27b0', sound: 'on' },
      { word: 'TOIT',  color: '#ff9800', sound: 't' },
    ],
    audioText: 'La poule pond un œuf sous le toit.',
    quiz: {
      question: 'Clique le mot ORANGE',
      correct: 'TOIT',
      options: ['POULE', 'POND', 'TOIT'],
    },
  },
  {
    id: 'ph007',
    text: 'Le ROI BOIT de l\'eau FROIDE.',
    coloredWords: [
      { word: 'ROI',    color: '#4caf50', sound: 'oi' },
      { word: 'BOIT',   color: '#ff9800', sound: 'b' },
      { word: 'FROIDE', color: '#2196f3', sound: 'oi' },
    ],
    audioText: 'Le roi boit de l\'eau froide.',
    quiz: {
      question: 'Combien de mots avec le son OI ?',
      correct: '2 mots',
      options: ['1 mot', '2 mots', '3 mots'],
    },
  },
  {
    id: 'ph008',
    text: 'Le CHIEN BONDIT sur le DIVAN.',
    coloredWords: [
      { word: 'CHIEN',  color: '#4caf50', sound: 'an' },
      { word: 'BONDIT', color: '#ff9800', sound: 'b' },
      { word: 'DIVAN',  color: '#f44336', sound: 'd' },
    ],
    audioText: 'Le chien bondit sur le divan.',
    quiz: {
      question: 'Quel mot commence par D ?',
      correct: 'DIVAN',
      options: ['CHIEN', 'BONDIT', 'DIVAN'],
    },
  },
  {
    id: 'ph009',
    text: 'La PLUIE TOMBE sur les TOITS.',
    coloredWords: [
      { word: 'PLUIE', color: '#9c27b0', sound: 'p' },
      { word: 'TOMBE', color: '#ff9800', sound: 't' },
      { word: 'TOITS', color: '#ff9800', sound: 'oi' },
    ],
    audioText: 'La pluie tombe sur les toits.',
    quiz: {
      question: 'Clique le mot VIOLET',
      correct: 'PLUIE',
      options: ['PLUIE', 'TOMBE', 'TOITS'],
    },
  },
  {
    id: 'ph010',
    text: 'Paul DESSINE un BEAU DRAGON.',
    coloredWords: [
      { word: 'DESSINE', color: '#f44336', sound: 'd' },
      { word: 'BEAU',    color: '#4caf50', sound: 'b' },
      { word: 'DRAGON',  color: '#ff9800', sound: 'an' },
    ],
    audioText: 'Paul dessine un beau dragon.',
    quiz: {
      question: 'Clique le mot VERT',
      correct: 'BEAU',
      options: ['DESSINE', 'BEAU', 'DRAGON'],
    },
  },
  {
    id: 'ph011',
    text: 'La DAME PROMÈNE son PETIT CHIEN.',
    coloredWords: [
      { word: 'DAME',   color: '#f44336', sound: 'd' },
      { word: 'PROMÈNE', color: '#9c27b0', sound: 'p' },
      { word: 'PETIT',  color: '#9c27b0', sound: 'p' },
    ],
    audioText: 'La dame promène son petit chien.',
    quiz: {
      question: 'Combien de mots en VIOLET ?',
      correct: '2 mots',
      options: ['1 mot', '2 mots', '3 mots'],
    },
  },
  {
    id: 'ph012',
    text: 'La BALEINE PLONGE dans la MER BLEUE.',
    coloredWords: [
      { word: 'BALEINE', color: '#4caf50', sound: 'b' },
      { word: 'PLONGE',  color: '#9c27b0', sound: 'p' },
      { word: 'BLEUE',   color: '#2196f3', sound: 'b' },
    ],
    audioText: 'La baleine plonge dans la mer bleue.',
    quiz: {
      question: 'Quel mot est bleu ?',
      correct: 'BLEUE',
      options: ['BALEINE', 'PLONGE', 'BLEUE'],
    },
  },
  {
    id: 'ph013',
    text: 'Je VOIS un BEAU POISSON dans l\'eau.',
    coloredWords: [
      { word: 'VOIS',    color: '#4caf50', sound: 'oi' },
      { word: 'BEAU',    color: '#ff9800', sound: 'b' },
      { word: 'POISSON', color: '#4caf50', sound: 'oi' },
    ],
    audioText: 'Je vois un beau poisson dans l\'eau.',
    quiz: {
      question: 'Combien de mots avec OI ?',
      correct: '2 mots',
      options: ['1 mot', '2 mots', '3 mots'],
    },
  },
  {
    id: 'ph014',
    text: 'Mon FRÈRE DORT et RÊVE de BONBONS.',
    coloredWords: [
      { word: 'FRÈRE',   color: '#4caf50', sound: '' },
      { word: 'DORT',    color: '#f44336', sound: 'd' },
      { word: 'BONBONS', color: '#ff9800', sound: 'on' },
    ],
    audioText: 'Mon frère dort et rêve de bonbons.',
    quiz: {
      question: 'Clique le mot ROUGE',
      correct: 'DORT',
      options: ['FRÈRE', 'DORT', 'BONBONS'],
    },
  },
  {
    id: 'ph015',
    text: 'Le POULAIN BROUTE dans le PÂTURAGE.',
    coloredWords: [
      { word: 'POULAIN',   color: '#9c27b0', sound: 'p' },
      { word: 'BROUTE',    color: '#4caf50', sound: '' },
      { word: 'PÂTURAGE',  color: '#9c27b0', sound: 'p' },
    ],
    audioText: 'Le poulain broute dans le pâturage.',
    quiz: {
      question: 'Combien de mots en VIOLET ?',
      correct: '2 mots',
      options: ['1 mot', '2 mots', '3 mots'],
    },
  },
];

export default PHRASES;
