const studio = 'https://www.pragmaticplay.com/en/games/';
export const editions = [
  { slug: 'gates-of-olympus-1000', name: 'Gates of Olympus 1000', rtp: '96,50%', theme: 'Олимп', mechanics: 'Каскады · совпадения от 8', source: studio + 'gates-of-olympus-1000/', description: 'Поле 6 × 5. В описании студии указаны множители от 2× до 1000× и общая механика совпадений от восьми символов по всему полю.' },
  { slug: 'sweet-bonanza', name: 'Sweet Bonanza', rtp: '96,48%', theme: 'Сладости', mechanics: 'Каскады · совпадения от 8', source: studio + 'sweet-bonanza/', description: 'Совпадения учитываются по всему полю. После зачёта символы удаляются, образуя каскад. Множители в дополнительном раунде складываются в конце каскада.' },
  { slug: 'sugar-rush', name: 'Sugar Rush', rtp: '96,50%', theme: 'Сладости', mechanics: 'Каскады · кластеры от 5', source: studio + 'sugar-rush/', description: 'Совпадения формируются кластерами из пяти и более символов. Позиции, участвовавшие в совпадениях, отмечаются и могут накапливать множители при повторных совпадениях.' },
];

const register = 'https://www.gamblingcommission.gov.uk/public-register/business/detail/';
export const operators = [
  { slug: '888', name: '888', company: '888 UK Limited', account: 39028, number: '039028-R-319297-014', domain: '888casino.com', since: '2014-11-01' },
  { slug: 'betfair', name: 'Betfair', company: 'Betfair Casino Limited', account: 39435, number: '039435-R-319329-009', domain: 'www.betfair.com', since: '2014-11-01' },
  { slug: 'ladbrokes', name: 'Ladbrokes', company: 'Ladbrokes Betting & Gaming Limited', account: 1611, number: '001611-R-319348-018', domain: '', since: '2014-11-01' },
].map(record => ({ ...record, territory: 'gb', source: register + record.account }));
