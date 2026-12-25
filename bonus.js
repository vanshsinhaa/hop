// Isolated learning round. No moves, scoring or discovery writes in the daily graph.
const ghost = 'https://en.wikipedia.org/wiki/Mission:_Impossible_%E2%80%93_Ghost_Protocol'
const tower = 'https://en.wikipedia.org/wiki/Burj_Khalifa'
export const bonus = [
  {
    question: 'Which Anil Kapoor film features a skyscraper stunt by Tom Cruise?',
    kind: 'film',
    choices: [
      [
        'Mubarakan',
        'Kapoor starred alongside Athiya Shetty in this comedy about twins. Try the spy film.',
        'https://en.wikipedia.org/wiki/Mubarakan',
      ],
      [
        'Mission: Impossible – Ghost Protocol',
        'Anil Kapoor plays Brij Nath in Ghost Protocol.',
        ghost,
        true,
      ],
      [
        'Fighter',
        'Kapoor joined Hrithik Roshan and Deepika Padukone in Fighter. Look for an earlier spy film.',
        'https://en.wikipedia.org/wiki/Fighter_(2024_film)',
      ],
    ],
  },
  {
    question: 'All three cities were filming locations. Where did Cruise scale the tower?',
    kind: 'pin',
    choices: [
      ['Dubai', 'Cruise climbed the outside of the Burj Khalifa in Dubai.', ghost, true],
      [
        'Vancouver',
        'The crew filmed at Canadian Motion Picture Park Studios. Try the desert city instead.',
        ghost,
      ],
      [
        'Mumbai',
        'Mumbai was a filming location and the home of Kapoor’s character. The tower is in another city.',
        ghost,
      ],
    ],
  },
  {
    question: 'Tap the last station to find out how high its spire reaches.',
    kind: 'flag',
    choices: [
      [
        'Burj Khalifa',
        'The Burj Khalifa in Dubai reaches 828 metres to the top of its spire.',
        tower,
        true,
      ],
    ],
  },
]
