# EP09 lines: (speaker, text, gap-before s). Audio: falas/NN.mp3 from Lovable; missing -> silent estimate.
L = [("T","PAI! SE TU FIZER ESSE GOL, EU VOU DEIXAR DE EXISTIR!",0.5),("L","PAI?! EU NEM BEIJEI NINGUÉM AINDA!",0.3),
("N","Nessa cidade, quando você completa dezoito anos, seu primeiro filho do futuro aparece pra te dar um único conselho.",1.4),
("N","O meu amigo recebeu um conselho pra investir em tecnologia.",2.4),("N","O outro foi avisado pra nunca fazer um corte americano.",0.9),
("N","Já o meu resolveu aparecer justamente no dia mais importante da minha vida.",1.2),
("N","Era a final do campeonato. E tinha um empresário europeu me observando da arquibancada.",0.4),
("E","Se esse garoto marcar, amanhã ele embarca pra Espanha.",0.4),("N","Eu já tava até escolhendo a cor da minha Lamborghini.",0.3),
("T","Aí, meu Deus. Cheguei atrasado!",3.0),("T","PAI! PARA!",0.9),("L","Espera aí... tu é meu filho mesmo?",1.4),("T","Infelizmente.",0.3),
("L","Então prova!",0.5),("T","Tu dorme abraçado com um travesseiro que chama Juliana.",0.3),("L","Fala baixo, desgraça!",0.5),
("T","Se tu fizer esse gol, vai morar na Espanha.",1.6),("L","Essa é meio que a ideia.",0.3),("T","Só que lá tu conhece outra mulher. Nunca conhece minha mãe. E eu nunca nasço.",0.4),
("L","Tá... mas essa mulher da Espanha é bonita?",1.0),("T","Eu atravessei quinze anos pra ouvir isso.",1.0),
("R","VAI BATER OU VAI MATRICULAR O MENINO NA ESCOLA?!",0.6),("C","LUCAS! CHUTA ESSA BOLA!",0.6),
("N","De um lado, milhões de reais, fama e uma carreira internacional.",0.8),("N","Do outro, um moleque que eu conhecia fazia trinta segundos e já tinha me chamado de burro três vezes.",0.4),
("T","Por favor, pai.",0.4),("L","Ah, quer saber?",1.8),("G","Rapaz...",3.4),("E","Pode cancelar a passagem.",3.0),
("N","Em menos de cinco segundos, eu perdi o campeonato, meu contrato e qualquer possibilidade de voltar naquele bairro.",0.4),
("J","Ô, ANIMAL! TU VAI PAGAR O MEU CARRINHO!",1.6),("T","Caramba... que saudade dessa voz.",0.6),("L","Essa é tua mãe?!",0.3),
("L","Bom... acho que a Espanha pode esperar.",1.4),("T","Vai lá. Pede desculpa, pergunta o nome dela e tenta agir como uma pessoa normal.",0.4),
("L","Oi, amor. Nosso filho mandou eu vir aqui.",1.8),("T","NÃO! NÃO! NÃO! ERA SÓ PEDIR DESCULPA!",2.4),("J","Então é você?",0.7),
("L","Como assim?",0.3),("M","MÃE! É ESSE AÍ MESMO!",1.6),("T","MANU?!",0.4),("L","EU TENHO GÊMEOS?!",0.4),
("J","Minha filha também veio do futuro me dar um conselho.",0.7),("L","Deixa eu adivinhar... casar comigo?",0.3),
("J","Não. Cobrar o carrinho de pipoca adiantado.",0.6),("M","Porque daqui a quinze anos ele ainda tá falando que vai pagar!",0.4)]
TAIL = 1.8
# Play order (1-based ids into L): opens on "Nessa cidade" (line 3); the "PAI!" hook (1,2) lands after Theo's arrival (11).
ORDER = [3,4,5,6,7,8,9,10,11,1,2] + list(range(12, len(L) + 1))
GAP0 = 0.1
