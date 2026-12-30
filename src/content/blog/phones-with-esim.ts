import type { BlogPost } from "./types";

// Checked 30 December 2026. iPhone: support.apple.com/118669 and /123879. Galaxy: samsung.com eSIM support
// pages (list differs per country). Pixel: support.google.com/pixelphone/answer/7086887.
export const phonesWithEsim: BlogPost = {
  slug: "which-phones-work-with-esim",
  published: true,
  date: "2026-12-30",
  image: "/home/solo-colosseum.webp",
  text: {
    "en": {
      "title": "Which phones work with an eSIM?",
      "summary": "iPhone, Samsung Galaxy and Google Pixel models with eSIM, and how to check your own phone in a minute.",
      "body": [
        {
          "p": "Most recent iPhones, Google Pixels and higher-end Samsung Galaxy phones have an eSIM. It can depend on where the phone was sold, so check your own phone before you buy a plan."
        },
        {
          "h2": "How can I check if my phone has an eSIM?"
        },
        {
          "p": "Try these:"
        },
        {
          "steps": [
            "Dial *#06#. If you see a number called EID, your phone has an eSIM.",
            "On iPhone, open Settings, General, About and look for EID.",
            "On Android, open Settings, About phone, and look for EID or an option to add an eSIM under the mobile network settings."
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "Check my phone"
        },
        {
          "h2": "Which iPhones support eSIM?"
        },
        {
          "p": "iPhone XR, XS and every later model, including iPhone SE from the 2nd generation. The exception: most iPhones bought in mainland China cannot use an eSIM."
        },
        {
          "h2": "Which Samsung Galaxy phones support eSIM?"
        },
        {
          "p": "Most Galaxy S models from the S20 on, and the Galaxy Z Fold and Z Flip phones. Some versions sold in certain countries, and many Galaxy A models, have none."
        },
        {
          "h2": "Which Google Pixel phones support eSIM?"
        },
        {
          "p": "Pixel 4 and every later model. For Pixel 3 and 3a it depends on where the phone was bought."
        },
        {
          "h2": "What about other brands?"
        },
        {
          "p": "Some Xiaomi, Motorola and other models have an eSIM, but it differs per version. Use the check above rather than the model name."
        },
        {
          "h2": "Is an eSIM enough, or must the phone be unlocked too?"
        },
        {
          "p": "It must also be unlocked, meaning not tied to one mobile operator. On iPhone, open Settings, General, About: next to Carrier Lock you should see No SIM restrictions."
        },
        {
          "h2": "What if my phone has no eSIM?"
        },
        {
          "p": "Use a physical SIM card. We post ours worldwide, with data included."
        },
        {
          "link": "/physical-sim",
          "label": "See the SIM card"
        }
      ],
      "faq": [
        {
          "question": "Does iPhone 11 work with an eSIM?",
          "answer": "Yes. It is newer than the iPhone XR, but it must be unlocked, and it should not be a mainland China version."
        },
        {
          "question": "Do Samsung Galaxy A phones have an eSIM?",
          "answer": "Many do not. Dial *#06# and look for an EID to be sure."
        },
        {
          "question": "Can a phone have eSIM only?",
          "answer": "Yes. iPhone 14 and later bought in the United States, and iPhone Air, have no SIM slot."
        }
      ]
    },
    "fr": {
      "title": "Quels téléphones sont compatibles avec une eSIM ?",
      "summary": "Les iPhone, Samsung Galaxy et Google Pixel avec eSIM, et comment vérifier votre téléphone en une minute.",
      "body": [
        {
          "p": "La plupart des iPhone récents, des Google Pixel et des Samsung Galaxy haut de gamme ont une eSIM. Cela peut dépendre du pays de vente : vérifiez votre téléphone avant d’acheter un forfait."
        },
        {
          "h2": "Comment vérifier si mon téléphone a une eSIM ?"
        },
        {
          "p": "Essayez ceci :"
        },
        {
          "steps": [
            "Composez *#06#. Si un numéro nommé EID s’affiche, votre téléphone a une eSIM.",
            "Sur iPhone, ouvrez Réglages, Général, Informations et cherchez EID.",
            "Sur Android, ouvrez Paramètres, À propos du téléphone, et cherchez EID, ou l’option d’ajout d’une eSIM dans les réglages du réseau mobile."
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "Vérifier mon téléphone"
        },
        {
          "h2": "Quels iPhone sont compatibles eSIM ?"
        },
        {
          "p": "Les iPhone XR, XS et tous les modèles suivants, dont l’iPhone SE à partir de la 2e génération. Exception : la plupart des iPhone achetés en Chine continentale ne peuvent pas utiliser d’eSIM."
        },
        {
          "h2": "Quels Samsung Galaxy sont compatibles eSIM ?"
        },
        {
          "p": "La plupart des Galaxy S à partir du S20, ainsi que les Galaxy Z Fold et Z Flip. Certaines versions vendues dans certains pays, et beaucoup de Galaxy A, n’en ont pas."
        },
        {
          "h2": "Quels Google Pixel sont compatibles eSIM ?"
        },
        {
          "p": "Le Pixel 4 et tous les modèles suivants. Pour les Pixel 3 et 3a, cela dépend de l’endroit où le téléphone a été acheté."
        },
        {
          "h2": "Et les autres marques ?"
        },
        {
          "p": "Certains modèles Xiaomi, Motorola et autres ont une eSIM, mais cela varie selon la version. Fiez-vous à la vérification ci-dessus plutôt qu’au nom du modèle."
        },
        {
          "h2": "Une eSIM suffit-elle, ou faut-il aussi un téléphone débloqué ?"
        },
        {
          "p": "Il doit aussi être débloqué, c’est-à-dire non lié à un seul opérateur. Sur iPhone, ouvrez Réglages, Général, Informations : à côté de Verrouillage opérateur, vous devez lire Aucune restriction SIM."
        },
        {
          "h2": "Que faire si mon téléphone n’a pas d’eSIM ?"
        },
        {
          "p": "Utilisez une carte SIM physique. Nous envoyons la nôtre dans le monde entier, avec des données incluses."
        },
        {
          "link": "/physical-sim",
          "label": "Voir la carte SIM"
        }
      ],
      "faq": [
        {
          "question": "L’iPhone 11 fonctionne-t-il avec une eSIM ?",
          "answer": "Oui. Il est plus récent que l’iPhone XR, mais il doit être débloqué et ne pas être une version de Chine continentale."
        },
        {
          "question": "Les Samsung Galaxy A ont-ils une eSIM ?",
          "answer": "Beaucoup n’en ont pas. Composez *#06# et cherchez un EID pour en être sûr."
        },
        {
          "question": "Un téléphone peut-il n’avoir que l’eSIM ?",
          "answer": "Oui. Les iPhone 14 et suivants achetés aux États-Unis, ainsi que l’iPhone Air, n’ont pas d’emplacement SIM."
        }
      ]
    },
    "es": {
      "title": "¿Qué teléfonos funcionan con eSIM?",
      "summary": "Modelos de iPhone, Samsung Galaxy y Google Pixel con eSIM, y cómo comprobar tu teléfono en un minuto.",
      "body": [
        {
          "p": "La mayoría de los iPhone recientes, los Google Pixel y los Samsung Galaxy de gama alta tienen eSIM. Puede depender del país donde se vendió, así que comprueba tu teléfono antes de comprar un plan."
        },
        {
          "h2": "¿Cómo sé si mi teléfono tiene eSIM?"
        },
        {
          "p": "Prueba esto:"
        },
        {
          "steps": [
            "Marca *#06#. Si aparece un número llamado EID, tu teléfono tiene eSIM.",
            "En iPhone, abre Ajustes, General, Información y busca EID.",
            "En Android, abre Ajustes, Información del teléfono, y busca EID o la opción de añadir una eSIM en los ajustes de red móvil."
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "Comprobar mi teléfono"
        },
        {
          "h2": "¿Qué iPhone admiten eSIM?"
        },
        {
          "p": "iPhone XR, XS y todos los posteriores, incluido el iPhone SE desde la 2.ª generación. La excepción: la mayoría de los iPhone comprados en China continental no pueden usar eSIM."
        },
        {
          "h2": "¿Qué Samsung Galaxy admiten eSIM?"
        },
        {
          "p": "La mayoría de los Galaxy S desde el S20 y los Galaxy Z Fold y Z Flip. Algunas versiones vendidas en ciertos países, y muchos Galaxy A, no la tienen."
        },
        {
          "h2": "¿Qué Google Pixel admiten eSIM?"
        },
        {
          "p": "Pixel 4 y todos los posteriores. En Pixel 3 y 3a depende de dónde se compró."
        },
        {
          "h2": "¿Y otras marcas?"
        },
        {
          "p": "Algunos modelos de Xiaomi, Motorola y otros tienen eSIM, pero varía según la versión. Fíate de la comprobación anterior más que del nombre del modelo."
        },
        {
          "h2": "¿Basta con tener eSIM o el teléfono debe estar liberado?"
        },
        {
          "p": "También debe estar liberado, es decir, no vinculado a un solo operador. En iPhone, abre Ajustes, General, Información: junto a Bloqueo del operador debe poner Sin restricciones de SIM."
        },
        {
          "h2": "¿Y si mi teléfono no tiene eSIM?"
        },
        {
          "p": "Usa una tarjeta SIM física. Enviamos la nuestra a todo el mundo, con datos incluidos."
        },
        {
          "link": "/physical-sim",
          "label": "Ver la tarjeta SIM"
        }
      ],
      "faq": [
        {
          "question": "¿Funciona el iPhone 11 con eSIM?",
          "answer": "Sí. Es posterior al iPhone XR, pero debe estar liberado y no ser una versión de China continental."
        },
        {
          "question": "¿Los Samsung Galaxy A tienen eSIM?",
          "answer": "Muchos no. Marca *#06# y busca un EID para asegurarte."
        },
        {
          "question": "¿Puede un teléfono tener solo eSIM?",
          "answer": "Sí. Los iPhone 14 y posteriores comprados en Estados Unidos, y el iPhone Air, no tienen ranura SIM."
        }
      ]
    },
    "pt": {
      "title": "Que telemóveis funcionam com eSIM?",
      "summary": "Modelos iPhone, Samsung Galaxy e Google Pixel com eSIM, e como verificar o seu telemóvel num minuto.",
      "body": [
        {
          "p": "A maioria dos iPhone recentes, dos Google Pixel e dos Samsung Galaxy de gama alta tem eSIM. Pode depender do país onde foi vendido, por isso verifique o seu antes de comprar um plano."
        },
        {
          "h2": "Como sei se o meu telemóvel tem eSIM?"
        },
        {
          "p": "Experimente:"
        },
        {
          "steps": [
            "Marque *#06#. Se aparecer um número chamado EID, o telemóvel tem eSIM.",
            "No iPhone, abra Definições, Geral, Informações e procure EID.",
            "No Android, abra Definições, Acerca do telefone, e procure EID ou a opção de adicionar um eSIM nas definições da rede móvel."
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "Verificar o meu telemóvel"
        },
        {
          "h2": "Que iPhone são compatíveis com eSIM?"
        },
        {
          "p": "iPhone XR, XS e todos os posteriores, incluindo o iPhone SE a partir da 2.ª geração. Exceção: a maioria dos iPhone comprados na China continental não pode usar eSIM."
        },
        {
          "h2": "Que Samsung Galaxy são compatíveis com eSIM?"
        },
        {
          "p": "A maioria dos Galaxy S a partir do S20 e os Galaxy Z Fold e Z Flip. Algumas versões vendidas em certos países, e muitos Galaxy A, não têm."
        },
        {
          "h2": "Que Google Pixel são compatíveis com eSIM?"
        },
        {
          "p": "Pixel 4 e todos os posteriores. Nos Pixel 3 e 3a depende de onde foi comprado."
        },
        {
          "h2": "E outras marcas?"
        },
        {
          "p": "Alguns modelos Xiaomi, Motorola e outros têm eSIM, mas varia consoante a versão. Confie na verificação acima e não apenas no nome do modelo."
        },
        {
          "h2": "Basta ter eSIM ou o telemóvel também tem de estar desbloqueado?"
        },
        {
          "p": "Também tem de estar desbloqueado, ou seja, não preso a um só operador. No iPhone, abra Definições, Geral, Informações: junto a Bloqueio de operador deve ler que não há restrições de SIM."
        },
        {
          "h2": "E se o meu telemóvel não tiver eSIM?"
        },
        {
          "p": "Use um cartão SIM físico. Enviamos o nosso para todo o mundo, com dados incluídos."
        },
        {
          "link": "/physical-sim",
          "label": "Ver o cartão SIM"
        }
      ],
      "faq": [
        {
          "question": "O iPhone 11 funciona com eSIM?",
          "answer": "Sim. É mais recente que o iPhone XR, mas tem de estar desbloqueado e não ser uma versão da China continental."
        },
        {
          "question": "Os Samsung Galaxy A têm eSIM?",
          "answer": "Muitos não têm. Marque *#06# e procure um EID para ter a certeza."
        },
        {
          "question": "Um telemóvel pode ter só eSIM?",
          "answer": "Sim. Os iPhone 14 e posteriores comprados nos Estados Unidos, e o iPhone Air, não têm ranhura SIM."
        }
      ]
    },
    "nl": {
      "title": "Welke telefoons werken met een eSIM?",
      "summary": "iPhone-, Samsung Galaxy- en Google Pixel-modellen met eSIM, en hoe je je eigen telefoon in een minuut controleert.",
      "body": [
        {
          "p": "De meeste recente iPhones, Google Pixels en duurdere Samsung Galaxy-telefoons hebben eSIM. Dat kan afhangen van het land van verkoop, dus controleer je eigen telefoon voor je een bundel koopt."
        },
        {
          "h2": "Hoe controleer ik of mijn telefoon eSIM heeft?"
        },
        {
          "p": "Probeer dit:"
        },
        {
          "steps": [
            "Toets *#06#. Zie je een nummer met de naam EID, dan heeft je telefoon eSIM.",
            "Op iPhone: open Instellingen, Algemeen, Info en zoek EID.",
            "Op Android: open Instellingen, Over de telefoon en zoek EID, of de optie om een eSIM toe te voegen bij de instellingen voor het mobiele netwerk."
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "Controleer mijn telefoon"
        },
        {
          "h2": "Welke iPhones ondersteunen eSIM?"
        },
        {
          "p": "iPhone XR, XS en alle latere modellen, ook iPhone SE vanaf de 2e generatie. Uitzondering: de meeste iPhones die op het Chinese vasteland zijn gekocht, kunnen geen eSIM gebruiken."
        },
        {
          "h2": "Welke Samsung Galaxy-telefoons ondersteunen eSIM?"
        },
        {
          "p": "De meeste Galaxy S-modellen vanaf de S20 en de Galaxy Z Fold en Z Flip. Sommige versies in bepaalde landen en veel Galaxy A-modellen hebben het niet."
        },
        {
          "h2": "Welke Google Pixels ondersteunen eSIM?"
        },
        {
          "p": "Pixel 4 en alle latere modellen. Bij Pixel 3 en 3a hangt het af van waar de telefoon is gekocht."
        },
        {
          "h2": "En andere merken?"
        },
        {
          "p": "Sommige modellen van Xiaomi, Motorola en anderen hebben eSIM, maar het verschilt per versie. Vertrouw op de controle hierboven, niet alleen op de modelnaam."
        },
        {
          "h2": "Is eSIM genoeg, of moet de telefoon ook simlockvrij zijn?"
        },
        {
          "p": "Hij moet ook simlockvrij zijn, dus niet aan één provider gebonden. Op iPhone: open Instellingen, Algemeen, Info: bij Providerslot hoort te staan dat er geen simbeperkingen zijn."
        },
        {
          "h2": "Wat als mijn telefoon geen eSIM heeft?"
        },
        {
          "p": "Gebruik een fysieke simkaart. Wij versturen de onze wereldwijd, met data inbegrepen."
        },
        {
          "link": "/physical-sim",
          "label": "Bekijk de simkaart"
        }
      ],
      "faq": [
        {
          "question": "Werkt de iPhone 11 met eSIM?",
          "answer": "Ja. Hij is nieuwer dan de iPhone XR, maar moet simlockvrij zijn en geen versie van het Chinese vasteland."
        },
        {
          "question": "Hebben Samsung Galaxy A-telefoons eSIM?",
          "answer": "Veel niet. Toets *#06# en zoek een EID om zeker te zijn."
        },
        {
          "question": "Kan een telefoon alleen eSIM hebben?",
          "answer": "Ja. iPhone 14 en later gekocht in de Verenigde Staten, en de iPhone Air, hebben geen simslot."
        }
      ]
    },
    "de": {
      "title": "Welche Handys haben eSIM?",
      "summary": "iPhone-, Samsung-Galaxy- und Google-Pixel-Modelle mit eSIM, und wie Sie Ihr Handy in einer Minute prüfen.",
      "body": [
        {
          "p": "Die meisten neueren iPhones, Google Pixel und hochwertigen Samsung-Galaxy-Handys haben eSIM. Das kann vom Verkaufsland abhängen, prüfen Sie daher Ihr Gerät, bevor Sie einen Tarif kaufen."
        },
        {
          "h2": "Wie prüfe ich, ob mein Handy eSIM hat?"
        },
        {
          "p": "So geht es:"
        },
        {
          "steps": [
            "Wählen Sie *#06#. Erscheint eine Nummer namens EID, hat Ihr Handy eSIM.",
            "Am iPhone: Einstellungen, Allgemein, Info öffnen und nach EID suchen.",
            "Bei Android: Einstellungen, Über das Telefon öffnen und nach EID suchen, oder in den Mobilfunkeinstellungen nach der Option, eine eSIM hinzuzufügen."
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "Mein Handy prüfen"
        },
        {
          "h2": "Welche iPhones unterstützen eSIM?"
        },
        {
          "p": "iPhone XR, XS und alle neueren Modelle, auch das iPhone SE ab der 2. Generation. Ausnahme: Die meisten in Festlandchina gekauften iPhones können keine eSIM nutzen."
        },
        {
          "h2": "Welche Samsung-Galaxy-Handys unterstützen eSIM?"
        },
        {
          "p": "Die meisten Galaxy-S-Modelle ab dem S20 sowie die Galaxy Z Fold und Z Flip. Manche in bestimmten Ländern verkauften Versionen und viele Galaxy-A-Modelle haben keine."
        },
        {
          "h2": "Welche Google Pixel unterstützen eSIM?"
        },
        {
          "p": "Pixel 4 und alle neueren Modelle. Beim Pixel 3 und 3a hängt es davon ab, wo das Handy gekauft wurde."
        },
        {
          "h2": "Und andere Marken?"
        },
        {
          "p": "Einige Modelle von Xiaomi, Motorola und anderen haben eSIM, je nach Version aber unterschiedlich. Verlassen Sie sich auf die Prüfung oben statt nur auf den Modellnamen."
        },
        {
          "h2": "Reicht eSIM, oder muss das Handy auch entsperrt sein?"
        },
        {
          "p": "Es muss auch entsperrt sein, also nicht an einen Anbieter gebunden. Am iPhone: Einstellungen, Allgemein, Info: Bei der SIM-Sperre sollte stehen, dass keine SIM-Beschränkungen bestehen."
        },
        {
          "h2": "Was, wenn mein Handy keine eSIM hat?"
        },
        {
          "p": "Nutzen Sie eine physische SIM-Karte. Unsere verschicken wir weltweit, mit Datenvolumen inklusive."
        },
        {
          "link": "/physical-sim",
          "label": "Zur SIM-Karte"
        }
      ],
      "faq": [
        {
          "question": "Funktioniert das iPhone 11 mit eSIM?",
          "answer": "Ja. Es ist neuer als das iPhone XR, muss aber entsperrt sein und darf keine Version aus Festlandchina sein."
        },
        {
          "question": "Haben Samsung-Galaxy-A-Handys eSIM?",
          "answer": "Viele nicht. Wählen Sie *#06# und suchen Sie nach einer EID, um sicherzugehen."
        },
        {
          "question": "Kann ein Handy nur eSIM haben?",
          "answer": "Ja. In den USA gekaufte iPhone 14 und neuer sowie das iPhone Air haben keinen SIM-Steckplatz."
        }
      ]
    },
    "it": {
      "title": "Quali telefoni funzionano con la eSIM?",
      "summary": "I modelli iPhone, Samsung Galaxy e Google Pixel con eSIM, e come controllare il tuo telefono in un minuto.",
      "body": [
        {
          "p": "La maggior parte degli iPhone recenti, dei Google Pixel e dei Samsung Galaxy di fascia alta ha la eSIM. Può dipendere dal paese di vendita: controlla il tuo telefono prima di comprare un piano."
        },
        {
          "h2": "Come controllo se il mio telefono ha la eSIM?"
        },
        {
          "p": "Prova così:"
        },
        {
          "steps": [
            "Digita *#06#. Se compare un numero chiamato EID, il telefono ha la eSIM.",
            "Su iPhone apri Impostazioni, Generali, Info e cerca EID.",
            "Su Android apri Impostazioni, Informazioni sul telefono e cerca EID, oppure l’opzione per aggiungere una eSIM nelle impostazioni della rete mobile."
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "Controlla il mio telefono"
        },
        {
          "h2": "Quali iPhone supportano la eSIM?"
        },
        {
          "p": "iPhone XR, XS e tutti i successivi, compreso iPhone SE dalla 2ª generazione. Eccezione: la maggior parte degli iPhone acquistati nella Cina continentale non può usare la eSIM."
        },
        {
          "h2": "Quali Samsung Galaxy supportano la eSIM?"
        },
        {
          "p": "La maggior parte dei Galaxy S dall’S20 in poi e i Galaxy Z Fold e Z Flip. Alcune versioni vendute in certi paesi e molti Galaxy A non ce l’hanno."
        },
        {
          "h2": "Quali Google Pixel supportano la eSIM?"
        },
        {
          "p": "Pixel 4 e tutti i successivi. Per Pixel 3 e 3a dipende da dove è stato acquistato."
        },
        {
          "h2": "E le altre marche?"
        },
        {
          "p": "Alcuni modelli Xiaomi, Motorola e di altri hanno la eSIM, ma cambia secondo la versione. Affidati al controllo qui sopra più che al nome del modello."
        },
        {
          "h2": "Basta la eSIM o il telefono deve anche essere sbloccato?"
        },
        {
          "p": "Deve anche essere sbloccato, cioè non legato a un solo operatore. Su iPhone apri Impostazioni, Generali, Info: accanto a Blocco operatore deve risultare che non ci sono restrizioni SIM."
        },
        {
          "h2": "E se il mio telefono non ha la eSIM?"
        },
        {
          "p": "Usa una SIM fisica. Spediamo la nostra in tutto il mondo, con dati inclusi."
        },
        {
          "link": "/physical-sim",
          "label": "Vedi la scheda SIM"
        }
      ],
      "faq": [
        {
          "question": "L’iPhone 11 funziona con la eSIM?",
          "answer": "Sì. È più recente dell’iPhone XR, ma deve essere sbloccato e non essere una versione della Cina continentale."
        },
        {
          "question": "I Samsung Galaxy A hanno la eSIM?",
          "answer": "Molti no. Digita *#06# e cerca un EID per esserne sicuro."
        },
        {
          "question": "Un telefono può avere solo la eSIM?",
          "answer": "Sì. Gli iPhone 14 e successivi acquistati negli Stati Uniti, e iPhone Air, non hanno lo slot SIM."
        }
      ]
    },
    "ar": {
      "title": "ما الهواتف التي تعمل مع eSIM؟",
      "summary": "طرازات iPhone وSamsung Galaxy وGoogle Pixel التي تدعم eSIM، وكيف تتحقق من هاتفك في دقيقة.",
      "body": [
        {
          "p": "معظم هواتف iPhone الحديثة وGoogle Pixel وهواتف Samsung Galaxy العليا تدعم eSIM. وقد يعتمد ذلك على بلد البيع، فتحقق من هاتفك قبل شراء باقة."
        },
        {
          "h2": "كيف أعرف إن كان هاتفي يدعم eSIM؟"
        },
        {
          "p": "جرّب ما يلي:"
        },
        {
          "steps": [
            "اطلب ‎*#06#‎. إذا ظهر رقم باسم EID فهاتفك يدعم eSIM.",
            "في iPhone افتح الإعدادات ثم عام ثم حول وابحث عن EID.",
            "في Android افتح الإعدادات ثم حول الهاتف وابحث عن EID، أو عن خيار إضافة eSIM في إعدادات شبكة الهاتف المحمول."
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "تحقق من هاتفي"
        },
        {
          "h2": "ما أجهزة iPhone التي تدعم eSIM؟"
        },
        {
          "p": "iPhone XR وXS وكل الطرازات اللاحقة، ومنها iPhone SE من الجيل الثاني. الاستثناء: معظم أجهزة iPhone المشتراة في البر الرئيسي للصين لا تستطيع استخدام eSIM."
        },
        {
          "h2": "ما هواتف Samsung Galaxy التي تدعم eSIM؟"
        },
        {
          "p": "معظم طرازات Galaxy S من S20 فصاعدًا وهواتف Galaxy Z Fold وZ Flip. بعض النسخ المباعة في بلدان معينة وكثير من طرازات Galaxy A لا تدعمها."
        },
        {
          "h2": "ما هواتف Google Pixel التي تدعم eSIM؟"
        },
        {
          "p": "Pixel 4 وكل الطرازات اللاحقة. أما Pixel 3 و3a فيعتمد على مكان الشراء."
        },
        {
          "h2": "وماذا عن العلامات الأخرى؟"
        },
        {
          "p": "بعض طرازات Xiaomi وMotorola وغيرها تدعم eSIM، لكن ذلك يختلف حسب النسخة. اعتمد على الفحص أعلاه لا على اسم الطراز فقط."
        },
        {
          "h2": "هل تكفي eSIM أم يجب أن يكون الهاتف غير مقفل؟"
        },
        {
          "p": "يجب أيضًا أن يكون غير مقفل على مشغّل واحد. في iPhone افتح الإعدادات ثم عام ثم حول: يجب أن يظهر بجانب قفل المشغّل أنه لا توجد قيود على الشريحة."
        },
        {
          "h2": "وماذا لو لم يكن في هاتفي eSIM؟"
        },
        {
          "p": "استخدم شريحة SIM. نرسل شريحتنا إلى جميع أنحاء العالم مع بيانات مضمّنة."
        },
        {
          "link": "/physical-sim",
          "label": "اعرض شريحة SIM"
        }
      ],
      "faq": [
        {
          "question": "هل يعمل iPhone 11 مع eSIM؟",
          "answer": "نعم. فهو أحدث من iPhone XR، لكن يجب أن يكون غير مقفل وألا يكون نسخة البر الرئيسي للصين."
        },
        {
          "question": "هل تدعم هواتف Samsung Galaxy A شريحة eSIM؟",
          "answer": "كثير منها لا يدعمها. اطلب ‎*#06#‎ وابحث عن EID للتأكد."
        },
        {
          "question": "هل يمكن أن يكون الهاتف بـ eSIM فقط؟",
          "answer": "نعم. iPhone 14 وما بعده المشترى في الولايات المتحدة وiPhone Air بلا منفذ شريحة."
        }
      ]
    },
    "zh": {
      "title": "哪些手机支持 eSIM？",
      "summary": "支持 eSIM 的 iPhone、三星 Galaxy 和 Google Pixel 机型，以及如何在一分钟内检查您的手机。",
      "body": [
        {
          "p": "大多数近年的 iPhone、Google Pixel 和三星 Galaxy 高端机型都支持 eSIM。是否支持可能取决于销售地区，购买套餐前请先检查自己的手机。"
        },
        {
          "h2": "如何检查手机是否支持 eSIM？"
        },
        {
          "p": "可以这样做："
        },
        {
          "steps": [
            "拨号 *#06#。如果看到名为 EID 的号码，手机就支持 eSIM。",
            "iPhone：打开“设置”>“通用”>“关于本机”，查找 EID。",
            "安卓手机：打开“设置”>“关于手机”查找 EID，或在移动网络设置中查找添加 eSIM 的选项。"
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "检查我的手机"
        },
        {
          "h2": "哪些 iPhone 支持 eSIM？"
        },
        {
          "p": "iPhone XR、XS 及之后的所有机型，包括第 2 代起的 iPhone SE。例外：在中国大陆购买的多数 iPhone 无法使用 eSIM。"
        },
        {
          "h2": "哪些三星 Galaxy 手机支持 eSIM？"
        },
        {
          "p": "S20 及之后的多数 Galaxy S 机型，以及 Galaxy Z Fold 和 Z Flip。部分国家销售的版本和很多 Galaxy A 机型不支持。"
        },
        {
          "h2": "哪些 Google Pixel 支持 eSIM？"
        },
        {
          "p": "Pixel 4 及之后的所有机型。Pixel 3 和 3a 取决于购买地点。"
        },
        {
          "h2": "其他品牌呢？"
        },
        {
          "p": "部分小米、摩托罗拉及其他机型支持 eSIM，但不同版本有差异。请以上述检查结果为准，不要只看型号名称。"
        },
        {
          "h2": "有 eSIM 就够了吗？手机还需要无锁吗？"
        },
        {
          "p": "手机还必须没有网络锁，即不绑定单一运营商。iPhone：打开“设置”>“通用”>“关于本机”，运营商锁一栏应显示无 SIM 卡限制。"
        },
        {
          "h2": "手机不支持 eSIM 怎么办？"
        },
        {
          "p": "请使用实体 SIM 卡。我们的 SIM 卡寄往全球，并含流量。"
        },
        {
          "link": "/physical-sim",
          "label": "查看 SIM 卡"
        }
      ],
      "faq": [
        {
          "question": "iPhone 11 能用 eSIM 吗？",
          "answer": "可以。它比 iPhone XR 新，但须无网络锁，且不是中国大陆版本。"
        },
        {
          "question": "三星 Galaxy A 系列有 eSIM 吗？",
          "answer": "很多没有。拨 *#06# 查看是否有 EID 即可确认。"
        },
        {
          "question": "有只支持 eSIM 的手机吗？",
          "answer": "有。在美国购买的 iPhone 14 及之后机型，以及 iPhone Air，没有 SIM 卡槽。"
        }
      ]
    },
    "ja": {
      "title": "eSIMに対応しているスマホは？",
      "summary": "eSIM対応のiPhone、Samsung Galaxy、Google Pixelと、お使いの端末を1分で確認する方法。",
      "body": [
        {
          "p": "最近のiPhone、Google Pixel、上位のSamsung Galaxyの多くはeSIMに対応しています。販売された国によって異なることがあるため、プランを買う前に端末を確認してください。"
        },
        {
          "h2": "eSIM対応かどうかはどう確認しますか？"
        },
        {
          "p": "次の方法を試してください。"
        },
        {
          "steps": [
            "*#06#と入力します。EIDという番号が表示されればeSIM対応です。",
            "iPhoneは「設定」「一般」「情報」を開き、EIDを探します。",
            "Androidは「設定」「デバイス情報」でEIDを探すか、モバイルネットワーク設定でeSIMの追加項目を探します。"
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "端末を確認する"
        },
        {
          "h2": "eSIM対応のiPhoneは？"
        },
        {
          "p": "iPhone XR、XS以降のすべての機種で、第2世代以降のiPhone SEも含まれます。例外として、中国本土で購入したiPhoneの多くはeSIMを利用できません。"
        },
        {
          "h2": "eSIM対応のSamsung Galaxyは？"
        },
        {
          "p": "S20以降の多くのGalaxy Sシリーズと、Galaxy Z Fold・Z Flipです。一部の国で販売された版や多くのGalaxy Aシリーズは非対応です。"
        },
        {
          "h2": "eSIM対応のGoogle Pixelは？"
        },
        {
          "p": "Pixel 4以降のすべての機種です。Pixel 3と3aは購入先によります。"
        },
        {
          "h2": "他のメーカーは？"
        },
        {
          "p": "XiaomiやMotorolaなどの一部機種はeSIMに対応していますが、版によって異なります。機種名だけでなく上の方法で確認してください。"
        },
        {
          "h2": "eSIM対応なら大丈夫？SIMロック解除も必要？"
        },
        {
          "p": "SIMロックがないことも必要です。iPhoneは「設定」「一般」「情報」を開き、キャリアロックの欄が「SIM制限なし」か確認します。"
        },
        {
          "h2": "端末がeSIM非対応の場合は？"
        },
        {
          "p": "物理SIMカードをご利用ください。当社のSIMカードはデータ付きで世界中に発送します。"
        },
        {
          "link": "/physical-sim",
          "label": "SIMカードを見る"
        }
      ],
      "faq": [
        {
          "question": "iPhone 11はeSIMで使えますか？",
          "answer": "使えます。iPhone XRより新しい機種です。ただしSIMロックがなく、中国本土版でないことが必要です。"
        },
        {
          "question": "Samsung Galaxy AシリーズにeSIMはありますか？",
          "answer": "多くはありません。*#06#でEIDの有無を確認してください。"
        },
        {
          "question": "eSIMだけのスマホはありますか？",
          "answer": "あります。米国で購入したiPhone 14以降とiPhone AirにはSIMスロットがありません。"
        }
      ]
    },
    "ko": {
      "title": "eSIM을 지원하는 휴대폰은?",
      "summary": "eSIM을 지원하는 iPhone, Samsung Galaxy, Google Pixel 모델과 내 휴대폰을 1분 만에 확인하는 방법.",
      "body": [
        {
          "p": "최신 iPhone, Google Pixel, 상위 Samsung Galaxy 휴대폰 대부분은 eSIM을 지원합니다. 판매 국가에 따라 다를 수 있으니 요금제를 사기 전에 확인하세요."
        },
        {
          "h2": "내 휴대폰이 eSIM을 지원하는지 어떻게 확인하나요?"
        },
        {
          "p": "다음을 시도해 보세요."
        },
        {
          "steps": [
            "*#06#을 누르세요. EID라는 번호가 보이면 eSIM을 지원합니다.",
            "iPhone: 설정, 일반, 정보에서 EID를 찾으세요.",
            "Android: 설정, 휴대전화 정보에서 EID를 찾거나 모바일 네트워크 설정에서 eSIM 추가 항목을 찾으세요."
          ]
        },
        {
          "link": "/device-compatibility",
          "label": "내 휴대폰 확인"
        },
        {
          "h2": "어떤 iPhone이 eSIM을 지원하나요?"
        },
        {
          "p": "iPhone XR, XS 및 이후 모든 모델이며 2세대 이상의 iPhone SE도 포함됩니다. 예외로, 중국 본토에서 구매한 iPhone 대부분은 eSIM을 쓸 수 없습니다."
        },
        {
          "h2": "어떤 Samsung Galaxy가 eSIM을 지원하나요?"
        },
        {
          "p": "S20 이후의 Galaxy S 대부분과 Galaxy Z Fold, Z Flip입니다. 일부 국가에서 판매된 버전과 많은 Galaxy A 모델은 지원하지 않습니다."
        },
        {
          "h2": "어떤 Google Pixel이 eSIM을 지원하나요?"
        },
        {
          "p": "Pixel 4 및 이후 모든 모델입니다. Pixel 3과 3a는 구매처에 따라 다릅니다."
        },
        {
          "h2": "다른 브랜드는 어떤가요?"
        },
        {
          "p": "일부 Xiaomi, Motorola 등의 모델은 eSIM이 있지만 버전마다 다릅니다. 모델 이름만 보지 말고 위 방법으로 확인하세요."
        },
        {
          "h2": "eSIM만 있으면 되나요, 잠금 해제도 필요한가요?"
        },
        {
          "p": "특정 통신사에 묶이지 않은 잠금 해제 상태여야 합니다. iPhone: 설정, 일반, 정보에서 통신사 잠금 항목에 SIM 제한 없음이 표시되어야 합니다."
        },
        {
          "h2": "휴대폰에 eSIM이 없다면?"
        },
        {
          "p": "실물 SIM 카드를 사용하세요. 저희 SIM 카드는 데이터가 포함되어 전 세계로 발송됩니다."
        },
        {
          "link": "/physical-sim",
          "label": "SIM 카드 보기"
        }
      ],
      "faq": [
        {
          "question": "iPhone 11은 eSIM을 지원하나요?",
          "answer": "네. iPhone XR보다 최신 모델이지만 잠금 해제 상태여야 하고 중국 본토 버전이 아니어야 합니다."
        },
        {
          "question": "Samsung Galaxy A 모델에도 eSIM이 있나요?",
          "answer": "없는 모델이 많습니다. *#06#을 눌러 EID가 있는지 확인하세요."
        },
        {
          "question": "eSIM만 있는 휴대폰도 있나요?",
          "answer": "네. 미국에서 구매한 iPhone 14 이후 모델과 iPhone Air에는 SIM 슬롯이 없습니다."
        }
      ]
    }
  },
};
