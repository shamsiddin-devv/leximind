import type { CefrLevel } from './Word';

type QuestionEntry = readonly [
  prompt: string,
  answer: string,
  ...distractors: string[],
];
export type PromotionQuestionEntry = { entry: QuestionEntry; passage?: string };
type Reading = { passage: string; questions: readonly QuestionEntry[] };
export type PromotionTarget = Exclude<CefrLevel, 'A1'>;

export const cefrQuestionBank = {
  A2: {
    grammar: [
      [
        'Last Saturday, we ___ the 9:15 train to town.',
        'took',
        'take',
        'were take',
        'have take',
      ],
      [
        'My new room is ___ than the old one.',
        'larger',
        'largest',
        'large',
        'more large',
      ],
      ['Complete with one word: There isn’t ___ milk in the fridge.', 'any'],
      [
        'I can’t meet you on Friday. I ___ my aunt that evening.',
        'am visiting',
        'visits',
        'visit always',
        'have visit',
      ],
      ['Complete with one word: How ___ does this bag cost?', 'much'],
    ],
    vocabulary: [
      [
        'At the station: “I’m coming back tonight. I’d like a ___ ticket, please.”',
        'return',
        'single',
        'receipt',
        'platform',
      ],
      [
        '“Could I ___ your charger? I’ll give it back after class.”',
        'borrow',
        'lend',
        'bring',
        'keep',
      ],
      [
        'You have finished eating at a café. What do you ask for before you pay?',
        'The bill',
        'The menu',
        'A reservation',
        'Directions',
      ],
      [
        'Complete with one word: Please turn ___ the lights before you leave. The room will be empty.',
        'off',
      ],
      [
        'A shop sign says “Sold out.” What does that mean?',
        'There are none left to buy.',
        'The shop has moved.',
        'The price has gone down.',
        'You can only pay in cash.',
      ],
    ],
    reading: [
      {
        passage:
          'Hi Noor, our swimming lesson is at 5:30 today, but the pool is in a different building. Wait for me at the main library entrance at 5:10 and we can walk there together. Bring a towel. The pool gives us a locker key, so you don’t need to bring a lock. — Leo',
        questions: [
          [
            'Where does Leo want to meet Noor?',
            'At the library entrance',
            'At the old pool',
            'Inside the new pool',
            'At Noor’s home',
          ],
          [
            'What should Noor bring?',
            'A towel',
            'A locker key',
            'A lock',
            'A library card',
          ],
        ],
      },
      {
        passage:
          'Community centre notice: The Friday cooking class has moved to Thursday this week only. It starts at seven as usual. The centre will provide all the ingredients, but please bring a container to take food home. If Thursday does not work for you, call our office by Wednesday evening for a refund.',
        questions: [
          [
            'Which class detail is changing this week?',
            'The day',
            'The start time',
            'The building',
            'The ingredients',
          ],
          [
            'When is the last time to ask for a refund?',
            'Wednesday evening',
            'Thursday morning',
            'Thursday at seven',
            'Friday evening',
          ],
          [
            'Why do students need a container?',
            'To carry the food home',
            'To collect a refund',
            'To bring ingredients',
            'To store their phones',
          ],
        ],
      },
    ],
  },
  B1: {
    grammar: [
      [
        'We ___ in this neighbourhood since the library opened.',
        'have lived',
        'lived',
        'are living',
        'will live',
      ],
      [
        'I ___ dinner when the fire alarm went off.',
        'was making',
        'have made',
        'make',
        'am making',
      ],
      [
        'If the bus is late, we ___ take a taxi instead.',
        'will',
        'would',
        'had',
        'were',
      ],
      [
        'Maya gave me a book ___ explains how to grow herbs indoors.',
        'which',
        'where',
        'who',
        'whose',
      ],
      [
        'Complete with one word: My coach told me ___ bring a bottle of water.',
        'to',
      ],
    ],
    vocabulary: [
      [
        'The speaker is ill, so we need to ___ the meeting until Monday.',
        'put off',
        'carry out',
        'take over',
        'give away',
      ],
      [
        'The train was ___ by forty minutes, but it still ran.',
        'delayed',
        'cancelled',
        'replaced',
        'missed',
      ],
      [
        'Which sentence asks politely for a product replacement?',
        'Could you send me another one?',
        'You must have bought another one.',
        'I wish I’d chosen another one.',
        'You shouldn’t sell another one.',
      ],
      [
        'Complete with one word: We ran ___ of printer paper halfway through the workshop.',
        'out',
      ],
      [
        'Our neighbours offered to ___ our cat while we were away.',
        'look after',
        'look for',
        'look into',
        'look up',
      ],
    ],
    reading: [
      {
        passage:
          'Our repair café opened after residents complained about having nowhere to take broken lamps and toasters. Visitors now bring items on Saturday mornings and work alongside volunteers to fix them. We do not promise that every item can be repaired. The idea is to help people learn a useful skill, even if they leave with the same broken toaster.',
        questions: [
          [
            'What led to the café opening?',
            'Residents lacked somewhere to take broken items.',
            'Volunteers wanted to sell appliances.',
            'The town closed a Saturday market.',
            'Residents needed a place to buy coffee.',
          ],
          [
            'How does the café define its main purpose?',
            'Giving visitors a chance to learn repair skills',
            'Fixing every item that arrives',
            'Replacing broken items at a low cost',
            'Training people to run cafés',
          ],
        ],
      },
      {
        passage:
          'When Rosa first joined the neighbourhood choir, she planned to stop after the summer concert. Then the group started rehearsing in a care home instead of the town hall. Residents began to attend the rehearsals and sing along. Rosa kept going, even after changing jobs, because she started to see the rehearsals as something she did for other people as well as for herself.',
        questions: [
          [
            'When did Rosa originally plan to leave?',
            'After the summer concert',
            'Before the first rehearsal',
            'After changing jobs',
            'When the choir returned to the town hall',
          ],
          [
            'What changed at the care home?',
            'Residents joined in with the singing.',
            'The choir stopped holding rehearsals.',
            'The choir charged people to attend.',
            'Rosa took over from the conductor.',
          ],
          [
            'What best explains why Rosa stayed?',
            'Singing took on a social purpose for her.',
            'She wanted a paid position as a singer.',
            'She found the rehearsals easier to get to.',
            'She had agreed to direct the next concert.',
          ],
        ],
      },
    ],
  },
  B2: {
    grammar: [
      [
        'If the committee had consulted residents, the proposal ___ more public support now.',
        'would have',
        'had had',
        'would have had',
        'has had',
      ],
      [
        'By the time the auditors arrive, the team ___ all the invoices.',
        'will have checked',
        'will check yesterday',
        'would be checking',
        'has checked yesterday',
      ],
      [
        'Complete with one word: The report, ___ findings were questioned at the meeting, is being revised.',
        'whose',
      ],
      [
        'The manager insisted that the incident ___ immediately.',
        'be reported',
        'reported',
        'was reporting',
        'to report',
      ],
      [
        'Complete with one word: The deadline was extended so ___ everyone could comment.',
        'that',
      ],
    ],
    vocabulary: [
      [
        'What does “the trial yielded inconclusive results” mean?',
        'The results did not settle the question.',
        'The trial failed to collect any data.',
        'The results confirmed the initial prediction.',
        'The trial was abandoned before it started.',
      ],
      [
        'The regulation is intended to ___ the risk of misleading advertising.',
        'reduce',
        'dissolve',
        'shorten',
        'detach',
      ],
      [
        '“The director stopped short of endorsing the plan.” What did the director do?',
        'Did not go as far as expressing support',
        'Approved it with one minor change',
        'Publicly called for it to be withdrawn',
        'Interrupted the vote',
      ],
      [
        'Complete with one word: The panel took the cost into ___ before making its recommendation.',
        'account',
      ],
      [
        '“There’s a trade-off between speed and accuracy.” What is being suggested?',
        'Improving one may come at the expense of the other.',
        'Both improve at exactly the same rate.',
        'Accuracy and speed are measured in the same way.',
        'Neither can be influenced by a decision.',
      ],
    ],
    reading: [
      {
        passage:
          'A city offered a rebate to households buying efficient appliances. After a year, electricity use fell by six percent among households that claimed the rebate. An independent review noted that many participants had already intended to replace their appliances and that electricity prices also rose during the trial. The review recommended continuing the scheme in a smaller pilot with a comparison group.',
        questions: [
          [
            'What concern does the review raise?',
            'The drop cannot confidently be attributed to the rebate.',
            'The electricity savings were greater than expected.',
            'The rebate failed to persuade anyone to buy an appliance.',
            'The city did not measure electricity use.',
          ],
          [
            'Why is a comparison group proposed?',
            'To separate the effect of the rebate from other changes',
            'To identify which appliances should be banned',
            'To determine whether electricity prices rose',
            'To make the rebate available to more households',
          ],
        ],
      },
      {
        passage:
          'A company began publishing every internal vacancy to make career moves fairer. Applications immediately doubled, though successful candidates were still usually recommended by a manager. An employee survey suggested that staff without recommendations were less sure how to interpret vacancy descriptions. The company is now piloting anonymous shortlisting and plans to review the quality of the guidance available to applicants.',
        questions: [
          [
            'What improved straight after the original change?',
            'The number of applications',
            'The success rate for unendorsed applicants',
            'The quality of managers’ recommendations',
            'The clarity of the vacancy descriptions',
          ],
          [
            'What does the survey suggest about access to opportunities?',
            'Posting vacancies alone did not remove every advantage.',
            'Applicants preferred positions to be filled privately.',
            'Recommendations mattered only after the job was offered.',
            'Most employees did not know jobs were being advertised.',
          ],
          [
            'What is the current pilot designed to change?',
            'How the initial shortlist is made',
            'How managers write recommendations',
            'How many vacancies are published',
            'How staff are paid after moving roles',
          ],
        ],
      },
    ],
  },
  C1: {
    grammar: [
      [
        'Only after the second review ___ how widely the figures had been misread.',
        'did the author realise',
        'the author did realise',
        'had realised the author',
        'the author realised',
      ],
      [
        'Had the safeguards been in place, the oversight ___ to the public in time.',
        'might have been disclosed',
        'might disclose',
        'might have disclosed',
        'might being disclosed',
      ],
      [
        'Complete with one word: ___ persuasive the proposal may sound, its figures still need checking.',
        'However',
      ],
      [
        '___ the practical objections, I still doubt the underlying assumption.',
        'Setting aside',
        'Having been set aside',
        'To have set aside',
        'Set aside by',
      ],
      [
        'Complete with one word: The evidence is too limited ___ draw a firm conclusion.',
        'to',
      ],
    ],
    vocabulary: [
      [
        'The agreement was a “tacit concession.” What is implied?',
        'The concession was understood without being explicitly stated.',
        'It was formally announced but later withdrawn.',
        'It held only under a written reservation.',
        'Neither side considered it a concession.',
      ],
      [
        'The report seeks to ___ the apparent contradiction between the two datasets.',
        'reconcile',
        'reimburse',
        'reciprocate',
        'relegate',
      ],
      [
        'What does “the findings are contingent on the sampling method” mean?',
        'The findings depend on how the sample was chosen.',
        'The findings apply independently of the method.',
        'The method was selected using the final findings.',
        'The findings require a larger budget.',
      ],
      [
        'Which formulation appropriately hedges a conclusion in a research paper?',
        'The pattern is consistent with this explanation.',
        'The pattern proves this explanation beyond doubt.',
        'This is the only explanation anyone could accept.',
        'The pattern categorically rules out all other causes.',
      ],
      [
        'Complete with one word: In light ___ the new evidence, the committee reopened the inquiry.',
        'of',
      ],
    ],
    reading: [
      {
        passage:
          'The museum describes its decision to digitise its archive as a victory for access. This is true in one sense: people abroad can now consult material that once required a visit. But the digital catalogue promotes objects that fit neatly into search categories. Objects whose provenance is uncertain are harder to find, even though such uncertainty is precisely what makes them valuable to some researchers. The problem is not the availability of the archive; it is what the interface makes visible.',
        questions: [
          [
            'What distinction structures the argument?',
            'Between making material available and making it discoverable',
            'Between domestic and overseas visitors',
            'Between verified and forged objects',
            'Between researchers and museum staff',
          ],
          [
            'Why mention objects of uncertain provenance?',
            'To illustrate a kind of value the classification system can obscure',
            'To show why the museum should remove inaccurate records',
            'To explain why foreign researchers cannot use the catalogue',
            'To argue that such objects must be displayed in person',
          ],
        ],
      },
      {
        passage:
          'The new productivity measure counts decisions completed per quarter. It was introduced to curb delays, yet some teams now divide a difficult decision into several smaller ones. Others have started avoiding work that calls for agreement across departments. The measure looks increasingly reliable on paper precisely as it becomes less informative in practice. The issue is not that staff disregard the indicator, but that they pay closer attention to it than its designers expected.',
        questions: [
          [
            'What does the writer identify as the underlying problem?',
            'The indicator changes the behaviour it is meant to observe.',
            'Staff are failing to report completed decisions.',
            'The organisation lacks quarterly records.',
            'Teams apply different formulas to the same figures.',
          ],
          [
            'Why do some teams divide difficult decisions into smaller ones?',
            'To increase their recorded total of completed decisions',
            'To transfer those decisions to another department',
            'To make the indicator harder to calculate',
            'To reduce the number of matters reported each quarter',
          ],
          [
            'What does “precisely as” emphasise in this context?',
            'The irony that better-looking figures coincide with less useful information',
            'The exact quarter in which performance fell',
            'The careful timing of the policy review',
            'The accuracy of the comparison across teams',
          ],
        ],
      },
    ],
  },
  C2: {
    grammar: [
      [
        'So ingrained ___ that even those it disadvantages seldom question it.',
        'has the convention become',
        'the convention has become',
        'does the convention became',
        'the convention has been becoming',
      ],
      [
        'The records, fragmentary ___, nonetheless contradict the official account.',
        'though they are',
        'they are despite',
        'as to being',
        'even being they',
      ],
      [
        'Complete with one word: Be that ___ it may, the revised account leaves a crucial question unanswered.',
        'as',
      ],
      [
        '“It is not so much that the rule is unclear as that it is applied selectively.” Which rendering preserves the emphasis?',
        'Selective enforcement is the real concern, more so than the wording.',
        'The rule is selectively enforced because it is unclear.',
        'Neither the wording nor the enforcement is open to criticism.',
        'The wording matters just as much as selective enforcement.',
      ],
      [
        '“Much as I admire her candour, I doubt it served her well on this occasion.” What does the opening clause do?',
        'Concedes a point before qualifying the overall judgement',
        'Makes admiration conditional on later events',
        'Claims that candour caused the speaker’s admiration',
        'Withdraws the speaker’s earlier admiration entirely',
      ],
    ],
    vocabulary: [
      [
        '“Calling the settlement generous would be charitable.” What is the speaker implying?',
        'Even a sympathetic description would struggle to justify calling it generous.',
        'The settlement was generous because it involved a charity.',
        'The settlement was both financially generous and lawful.',
        'Generosity is irrelevant to how the settlement should be described.',
      ],
      [
        '“His explanation was disingenuous.” Which criticism is being made?',
        'He presented himself as more candid than he really was.',
        'He showed too much concern for other people.',
        'He gave an argument whose details were too technical.',
        'He was sincere but did not know the facts.',
      ],
      [
        'The phrase “more honoured in the breach than in the observance” most nearly describes which situation?',
        'A convention is broken more often than it is followed.',
        'A new rule is more respected than the one it replaced.',
        'A violation is punished more severely than compliance is rewarded.',
        'People follow a custom while openly objecting to it.',
      ],
      [
        'A reviewer says a novel “wears its learning lightly.” What is being praised?',
        'It draws on scholarship without becoming ostentatious.',
        'It omits details that would require research.',
        'It treats its serious themes as mere entertainment.',
        'It is easy to read because its subject is familiar.',
      ],
      [
        'Complete with one word: The proposal is admirable in principle, though its merits are largely academic in the absence ___ funding.',
        'of',
      ],
    ],
    reading: [
      {
        passage:
          'At the unveiling of the restored theatre, the architect thanked the trustees for their unwavering commitment to the original design. The thanks were generous: the trustees had spent three years insisting that the original floor plan was an obstacle to commercial use. What survived of it did so largely because a survey revealed that removing the oldest walls would cost more than retaining them. Today those walls are held up as evidence of principled stewardship, a principle whose discovery happened to coincide with a revised estimate.',
        questions: [
          [
            'What does “the thanks were generous” convey?',
            'The architect gave the trustees more credit than their conduct warranted.',
            'The architect made a substantial financial contribution.',
            'The trustees paid to restore every historic feature.',
            'The speaker was unexpectedly frank about the trustees’ errors.',
          ],
          [
            'What is the effect of the last clause?',
            'It casts doubt on a moral justification by exposing a financial motive.',
            'It endorses the trustees’ final decision as an act of principle.',
            'It suggests the survey underestimated the cost of preservation.',
            'It attributes the original design to the trustees.',
          ],
        ],
      },
      {
        passage:
          'The editor defended her decision to retain a disputed passage on the grounds that excision would falsify the record. Her critics replied that the record had already been altered by singling that passage out for prominent display. Neither side doubted its authenticity. They differed over whether restraint consisted in changing as little as possible or in declining to make one authentic fragment stand for the whole.',
        questions: [
          [
            'What point is shared by the editor and her critics?',
            'The passage is authentic.',
            'The record should be left on prominent display.',
            'The decision to retain the passage falsifies the record.',
            'The passage should be given a representative role.',
          ],
          [
            'What is at stake in the disagreement about restraint?',
            'Whether fidelity lies in preserving material or in resisting selective emphasis',
            'Whether the editor has legal authority to alter the collection',
            'Whether readers can identify which passages are authentic',
            'Whether a partial collection should be made available at all',
          ],
          [
            'Why do the critics say the record had already been altered?',
            'The placement of the passage changed how readers would interpret the whole.',
            'The passage was secretly rewritten before publication.',
            'Some of the original evidence had been destroyed.',
            'An annotation cast doubt on the passage’s authenticity.',
          ],
        ],
      },
    ],
  },
} satisfies Record<
  PromotionTarget,
  {
    grammar: readonly QuestionEntry[];
    vocabulary: readonly QuestionEntry[];
    reading: readonly Reading[];
  }
>;
