/* Conteúdo editável do site. Para incluir um evento, coloque a foto em
   assets/eventos/ e copie uma das linhas abaixo.
   tam: 'gg' (largo), 'alto' ou ''   |   cor: true mantém a foto colorida */
const EVENTOS = [
  {id:'f1-paddock',  nome:'Fórmula 1, Paddock Club',  cat:'motor',       tam:'gg',   cor:true, top:1, txt:'Casting, A&B e entretenimento artístico na área mais exclusiva do GP.', serv:['Casting','A&B','Entretenimento']},
  {id:'f1-fanzone',  nome:'Fórmula 1, Arena Fanzone', cat:'motor',       tam:'alto', cor:true, top:1, txt:'Casting bilíngue, entretenimento, coordenação e A&B para receber os fãs.', serv:['Casting bilíngue','Entretenimento','Coordenação','A&B']},
  {id:'fator-x',     nome:'Fator X Live',             cat:'corporativo', tam:'gg',   cor:true, top:1, txt:'Casting de 210 promotores e operação para 8 mil convidados.', serv:['Casting','Operação']},
  {id:'harley',      nome:'Harley-Davidson',          cat:'motor',       tam:'', top:1, txt:'Casting no estande da marca, no clima certo para o público de duas rodas.', serv:['Casting']},
  {id:'globo',       nome:'Rede Globo',               cat:'midia',       tam:'', top:1, txt:'Receptivo no Criança Esperança.', serv:['Receptivo']},
  {id:'unica',       nome:'Única Eventos',            cat:'corporativo', tam:'', top:1, txt:'Equipe de receptivo ao lado de personagens caracterizados.', serv:['Casting']},
  {id:'santander',   nome:'Santander',                cat:'marcas',      tam:'alto', txt:'Equipe de promotores uniformizada para a marca.', serv:['Promotores']},
  {id:'estadao',     nome:'Estadão PME',              cat:'midia',       tam:'', txt:'Recepção dos convidados no balcão do evento.', serv:['Receptivo']},
  {id:'chevrolet',   nome:'Chevrolet',                cat:'motor',       tam:'', txt:'Equipe de promotores em ação da marca.', serv:['Promotores']},
  {id:'pandora',     nome:'Pandora',                  cat:'marcas',      tam:'', txt:'Receptivo na loja da marca.', serv:['Receptivo']},
  {id:'hertz',       nome:'Hertz',                    cat:'marcas',      tam:'', txt:'Ação de rua com entrega de brindes.', serv:['Sampling']},
  {id:'band',        nome:'TV Bandeirantes',          cat:'midia',       tam:'alto', txt:'Receptivo em evento da emissora.', serv:['Receptivo']},
  {id:'einstein',    nome:'Hospital Albert Einstein', cat:'corporativo', tam:'', txt:'Recepção e atendimento aos participantes.', serv:['Receptivo']},
  {id:'volkswagen',  nome:'Volkswagen',               cat:'motor',       tam:'', txt:'Receptivo no estande da marca.', serv:['Receptivo']},
  {id:'dkt',         nome:'DKT International',        cat:'marcas',      tam:'', txt:'Equipe de promotores em ação de rua.', serv:['Promotores']},
  {id:'radio-globo', nome:'Rádio Globo e CBN',        cat:'midia',       tam:'', txt:'Equipe de apoio em evento da rádio.', serv:['Promotores']},
  {id:'braskem',     nome:'Braskem',                  cat:'corporativo', tam:'gg', txt:'Receptivo no estande da empresa.', serv:['Receptivo']}
];

const LOOKS = {
  f:[
    {img:'f1',c:'t',nome:'Terno preto',txt:'Para recepção de gala, premiação e eventos corporativos.'},
    {img:'f3',c:'m',nome:'Terno com camisa branca',txt:'Clássico e leve, bom para congressos e feiras.'},
    {img:'f4',c:'k',nome:'Total black',txt:'Discreto e moderno. Funciona em quase tudo.'},
    {img:'f5',c:'r',nome:'Camiseta branca e calça preta',txt:'Descontraído na medida para ativações de marca.'},
    {img:'f6',c:'t',nome:'Camiseta branca e jeans',txt:'Clima de rua, festival e público jovem.'}],
  m:[
    {img:'m1',c:'r',nome:'Terno preto',txt:'Para recepção de gala, premiação e eventos corporativos.'},
    {img:'m2',c:'m',nome:'Terno com camisa preta',txt:'Elegante sem gravata, bom para coquetéis e lançamentos.'},
    {img:'m3',c:'k',nome:'Total black',txt:'Discreto e moderno. Funciona em quase tudo.'},
    {img:'m4',c:'t',nome:'Camiseta branca e calça preta',txt:'Descontraído na medida para ativações de marca.'},
    {img:'m5',c:'r',nome:'Camiseta branca e jeans',txt:'Clima de rua, festival e público jovem.'}]
};

const ABERTURA = {
  contratar:{linhas:['Grandes','experiências','começam com as','<span class="c-verde">pessoas certas.</span>'],txt:'Casting, A&B, entretenimento e coordenação para eventos que precisam dar certo de primeira.',c1:['Pedir orçamento','#/contato'],c2:['Ver eventos','#/eventos']},
  trabalhar:{linhas:['Você tem','o talento.','A gente tem','<span class="c-coral">o evento.</span>'],txt:'Entre para o casting da Lury e trabalhe em eventos como a Fórmula 1.',c1:['Entrar no casting','#/contato'],c2:['Como funciona','#/vagas']}
};
