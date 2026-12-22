# EP10 narration with Kokoro (free, local). One take per sentence: speed per mood, pause after, a second
# voice (and pitch) for the dialogue lines; then join, light EQ + compression, and write the SRT (one cue per sentence).
import sys, re, json, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro(sys.argv[1] + "/kokoro-v1.0.onnx", sys.argv[1] + "/voices-v1.0.bin")
N, A, P, S = 1.38, 1.5, 1.15, 1.08   # normal, action, punchline set-up, suspense (713 words: Shorts pace)
# (text, speed, pause after s, voice, pitch semitones)
L = [
("Uma mulher com o cabelo na cintura conseguia levantar um caminhão.", A, .2),
("Nessa cidade, quanto mais cabelo você tinha, mais forte você era.", N, .25),
("E um único barbeiro já tinha sido condenado a quarenta e cinco anos de prisão...", N, .2),
("por deixar um homem na régua.", P, .45),
("Uma criança com cabelo cacheado conseguia derrubar uma parede.", A, .3),
("E um calvo precisava pedir ajuda pra abrir uma garrafa de Coca-Cola.", P, .45),
("Inclusive, nessa cidade, a coisa mais assustadora que um homem podia encontrar no travesseiro não era uma aranha.", N, .35),
("Eram três fios de cabelo.", S, .5),
("Só que existia um pequeno problema.", P, .3),
("O nosso amigo Kevin tinha dezessete anos e já estava ficando calvo.", N, .35),
("O pai dele tentou consolar o menino.", N, .2),
("Relaxa, filho. Na tua idade eu também era assim.", .95, .35, "pm_santa", -1),
("O Kevin olhou pra cabeça do pai.", P, .35),
("E começou a chorar mais ainda.", N, .45),
("Na escola, a situação era pior.", N, .2),
("O aluno mais forte da sala era o Enzo, um miserável que não cortava o cabelo desde que nasceu.", A, .2),
("Ele tinha uma trança de quatro metros e usava ela pra reservar lugar na fila da merenda.", N, .3),
("E sempre que o Kevin tentava passar, o Enzo levantava ele pela mochila e pendurava no ventilador.", A, .4),
("Um dia, uma menina chamada Júlia resolveu defender o Kevin.", N, .2),
("O Enzo começou a rir.", N, .35),
("Até ela tirar o coque.", S, .5),
("O cabelo da menina chegou no chão.", A, .3),
("O Enzo pediu desculpa até por coisas que ele ainda pretendia fazer.", N, .5),
("Só que naquele mesmo dia, o governo anunciou o campeonato nacional de força.", A, .2),
("O vencedor receberia dez milhões de reais.", N, .3),
("E o Kevin resolveu participar.", P, .35),
("A mãe dele perguntou se ele tinha perdido a cabeça.", N, .3),
("O pai respondeu que, pelo menos, o cabelo ele já tinha perdido.", N, .5),
("Mas o Kevin tinha um plano.", P, .3),
("Primeiro, comprou uma peruca de três metros.", N, .25),
("Tentou levantar uma cadeira.", N, .3),
("Não conseguiu.", S, .45),
("Depois, passou cinco litros de produto pra crescimento capilar.", N, .3),
("Cresceu uma sobrancelha.", P, .35),
("E só de um lado.", S, .5),
("Desesperado, ele procurou o único barbeiro clandestino da cidade.", A, .2),
("Um velho completamente careca, que morava escondido embaixo de uma farmácia.", N, .3),
("O velho ouviu a história do Kevin e começou a rir.", N, .25),
("Quem foi que te disse que o cabelo precisava estar na cabeça?", .9, .4, "pm_santa", -2),
("O Kevin ficou olhando pra ele.", P, .35),
("Até que o velho levantou a calça.", S, .4),
("A perna daquele homem parecia a Floresta Amazônica.", N, .3),
("E com apenas um dedo, ele levantou a farmácia inteira.", A, .45),
("Foi aí que o Kevin descobriu que o governo escondia uma informação da população.", S, .3),
("Qualquer pelo do corpo dava força.", P, .4),
("E sabe quem era o dono da maior empresa de depilação do país?", S, .45),
("O próprio presidente.", P, .5),
("No dia do campeonato, o Enzo apareceu com sete metros de cabelo.", A, .2),
("A Júlia apareceu com nove.", A, .25),
("E o Kevin apareceu de chinelo, bermuda e uma entrada na cabeça que já dava pra estacionar uma moto.", N, .4),
("Todo mundo começou a rir.", N, .3),
("Até o Kevin tirar a camiseta.", S, .45),
("O narrador do campeonato perguntou quem tinha autorizado a entrada de um urso.", N, .5),
("A luta começou.", A, .2),
("O Enzo tentou levantar o Kevin.", A, .15),
("Não conseguiu.", A, .2),
("Tentou empurrar.", A, .15),
("Não conseguiu.", A, .3),
("O Kevin simplesmente pegou o Enzo pela trança e começou a usar ele de corda de pular.", A, .3),
("A arquibancada foi à loucura.", A, .4),
("Mas antes que o Kevin recebesse o prêmio, o presidente apareceu e mandou desclassificar o menino.", N, .2),
("Segundo ele, aquilo era uma vantagem injusta.", N, .3),
("Foi quando o velho barbeiro entrou na arena e perguntou:", N, .2),
("Então explica pra todo mundo por que você usa essa peruca.", .92, .45, "pm_santa", -2),
("O presidente ficou branco.", P, .3),
("O velho puxou a peruca dele.", A, .3),
("Completamente careca.", S, .5),
("A população ficou em silêncio.", S, .6),
("O Kevin começou a rir e foi pra cima do presidente.", A, .2),
("Só que o presidente segurou o garoto com dois dedos.", A, .2),
("E arrancou metade da arena do chão.", A, .45),
("O velho barbeiro arregalou os olhos.", N, .2),
("Não é possível. De onde vem tanta força?", .95, .45, "pm_santa", -2),
("O presidente sorriu.", S, .35),
("E começou a desabotoar a camisa.", S, .6),
("Foi nesse momento que todo mundo descobriu que o presidente era, na verdade, o pai do Kevin usando um bigode falso.", N, .45),
("Pai?! Mas você não conseguia nem abrir uma garrafa de Coca-Cola!", 1.18, .4, "pm_alex", 2),
("Filho, eu conseguia. Eu só queria que você levantasse do sofá.", .95, .6, "pm_santa", -1),
("E agora me responde uma coisa.", N, .3),
("Se qualquer pelo do corpo dá força...", S, .35),
("Quem seria mais forte nessa cidade?", S, .4),
("Um homem que nunca se depilou na vida...", N, .35),
("Ou um cachorro da raça Shih-tzu?", P, .8),
]
sr0, out, cues, t = 24000, [], [], 0.0  # the voice starts on frame 1
out.append(np.zeros(int(sr0 * t), np.float32))
for i, row in enumerate(L):
    txt, sp, pause = row[:3]; sp = sp * 1.25 if sp < 1 else sp; pause *= 0.7; v = row[3] if len(row) > 3 else "pm_alex"; pt = row[4] if len(row) > 4 else 0
    a, sr = K.create(txt, voice=v, speed=sp, lang="pt-br"); a = a.astype(np.float32)
    if pt:  # pitch by resampling, then keep the speed (atempo) via ffmpeg
        sf.write("/tmp/_p.wav", a, sr)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "/tmp/_p.wav", "-af", f"asetrate={int(sr * 2 ** (pt / 12))},aresample={sr},atempo={1 / 2 ** (pt / 12):.4f}", "/tmp/_q.wav"], check=True)
        a, _ = sf.read("/tmp/_q.wav", dtype="float32")
    # trim silence at both ends
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 200): nz[-1] + 400] if len(nz) else a
    cues.append((t, t + len(a) / sr0, txt)); out += [a, np.zeros(int(sr0 * pause), np.float32)]; t += len(a) / sr0 + pause
    print(i + 1, f"{t:.1f}s", flush=True)
sf.write("/tmp/_raw.wav", np.concatenate(out), sr0)
# "magic": warmth + presence EQ, gentle compression, loudness to -16 LUFS, a touch of room
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "/tmp/_raw.wav", "-af",
  "highpass=f=70,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=3,equalizer=f=7500:t=q:w=1:g=-2,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,aecho=0.8:0.5:22:0.06,loudnorm=I=-16:TP=-1.5:LRA=9",
  "-ar", "44100", "-b:a", "192k", "narracao.mp3"], check=True)
fmt = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
open("narracao.srt", "w").write("\n".join(f"{i}\n{fmt(a)} --> {fmt(b)}\n{x}\n" for i, (a, b, x) in enumerate(cues, 1)))
print("total", round(t, 1), "s")
