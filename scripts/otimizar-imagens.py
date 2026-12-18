#!/usr/bin/env python3
"""Otimiza as artes originais da campanha para WebP.

Uso (a partir da pasta Website):
    python scripts/otimizar-imagens.py

O script procura as pastas Players/, NPCs/, Inimigos/ e Cenario/ na pasta
pai de Website/. Requer Pillow:  pip install pillow

As imagens finais ficam em public/assets/img/. Uma versão menor de cada
imagem é gerada em public/assets/img/thumbs/ para os cartões do site.
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]  # Website/
SOURCE = ROOT.parent                     # pasta RPG/
OUTPUT = ROOT / "public" / "assets" / "img"

# origem -> destino (relativo a public/assets/img)
MAPPING: dict[str, str] = {
    # Equipe
    "Players/Lucas.jpg": "personagens/bran-kangee.webp",
    "Players/Alfredo.png": "personagens/alfredo-black.webp",
    "Players/Heitor.png": "personagens/heitor-brown.webp",
    "Players/Fuen.jpg": "personagens/fuen.webp",
    # NPCs
    "NPCs/Bruno.png": "npcs/bruno.webp",
    "NPCs/caioChefeLampiao.jpeg": "npcs/caio.webp",
    "NPCs/Capitao Jones.png": "npcs/capitao-jones.webp",
    "NPCs/Carlos.jpg": "npcs/carlos.webp",
    "NPCs/Carter.png": "npcs/carter.webp",
    "NPCs/Cinthia.png": "npcs/cintia.webp",
    "NPCs/Fumaca.png": "npcs/fumaca.webp",
    "NPCs/Jorge.png": "npcs/jorge.webp",
    "NPCs/Lagarto.png": "npcs/lagarto.webp",
    "NPCs/Marcus.webp": "npcs/marcus.webp",
    "NPCs/Nayadu.png": "npcs/nayadu.webp",
    "NPCs/Olivia.webp": "npcs/olivia.webp",
    "NPCs/Olivia2.png": "npcs/olivia-2.webp",
    "NPCs/Prefeito.jpg": "npcs/prefeito.webp",
    "NPCs/Sharon.png": "npcs/sharon.webp",
    "NPCs/Shay.png": "npcs/shay.webp",
    # Ameaças
    "Inimigos/Cachorro.png": "ameacas/cao-radioativo.webp",
    "Inimigos/ComfyUI_00066_.png": "ameacas/ghouls.webp",
    "Inimigos/CricketSlasher.webp": "ameacas/cricket-slasher.webp",
    "Inimigos/miniBoss.jpg": "ameacas/golem-de-vinhas.webp",
    "Inimigos/PackOfDogs.png": "ameacas/coiotes-do-deserto.webp",
    "Inimigos/Pesadelo.png": "ameacas/pesadelo.webp",
    "Inimigos/RaiderBoss-Zara.png": "ameacas/zara.webp",
    "Inimigos/RaiderLT-Brak.png": "ameacas/brak.webp",
    "Inimigos/raiders.jpeg": "ameacas/saqueadores.webp",
    "Inimigos/wraith.jpg": "ameacas/espectro.webp",
    "Inimigos/wraith2.jpg": "ameacas/espectro-2.webp",
    "Cenario/SuperMutant.jpeg": "ameacas/supermutante.webp",
    "Cenario/cenaArvore.jpg": "ameacas/ivy.webp",
    "Cenario/DestroyedSinth.jpg": "ameacas/sinth.webp",
    # Cenários
    "Cenario/areinha.jpeg": "cenario/areinha.webp",
    "Cenario/CaminhaoFumaca.png": "cenario/caminhao-fumaca.webp",
    "Cenario/portaLampiao.jpeg": "cenario/porta-do-pequeno-lampiao.webp",
    "Cenario/pequenoLampiao.jpeg": "cenario/pequeno-lampiao.webp",
    "Cenario/Vault 51.png": "cenario/vault-51.webp",
    "Cenario/Saida da Vault.png": "cenario/saida-da-vault-51.webp",
    "Cenario/Vault 15.png": "cenario/vault-15.webp",
    "Cenario/Esmeralda.jpg": "cenario/esmeralda.webp",
    "Cenario/Quarto Capitão.png": "cenario/quarto-do-capitao.webp",
    "Cenario/mapa.png": "cenario/mapa.webp",
    # Acervo visual
    "Cenario/Deck.png": "acervo/baralho-vintage.webp",
    "Cenario/Krea2_turbo_01432_.png": "acervo/aeronave.webp",
    "Cenario/Krea2_turbo_01558_.png": "acervo/posto-de-estrada.webp",
    "Cenario/ComfyUI_00316_.png": "acervo/camara-de-transmutacao.webp",
    "Cenario/ComfyUI_00322_.png": "acervo/camara-de-transmutacao-2.webp",
    "Cenario/Power Armor.png": "acervo/power-armor.webp",
    "Cenario/Missile Shot.png": "acervo/missil.webp",
    "Cenario/VertibirdPursuing.png": "acervo/vertibird.webp",
}


# Recortes especiais: usados como retrato no site sem alterar a arte original.
# origem -> (caixa em pixels, destino, largura máxima, qualidade)
CROPS: dict[str, tuple[tuple[int, int, int, int], str, int, int]] = {
    # Bran Kangee: a arte original é uma prancha de personagem com textos.
    # O retrato usa um recorte do rosto; a prancha completa continua na galeria.
    "Players/Lucas.jpg": ((552, 24, 1000, 584), "retratos/bran-kangee.webp", 720, 86),
}


def _flatten(image: Image.Image) -> Image.Image:
    """Remove transparência opaca e converte para RGB/RGBA adequado a WebP."""
    if image.mode == "P":
        image = image.convert("RGBA")
    if image.mode in ("RGBA", "LA"):
        alpha = image.getchannel("A")
        if alpha.getextrema() == (255, 255):
            return image.convert("RGB")
        return image.convert("RGBA")
    return image.convert("RGB")


def optimize(source: Path, destination: Path, width: int, quality: int) -> tuple[int, int]:
    destination.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        image.load()
        image = _flatten(image)
        if image.width > width:
            ratio = width / image.width
            image = image.resize((width, round(image.height * ratio)), Image.Resampling.LANCZOS)
        image.save(destination, "WEBP", quality=quality, method=6)
        return image.size


def main() -> None:
    total_in = 0
    total_out = 0
    missing = []
    for source_rel, dest_rel in MAPPING.items():
        source = SOURCE / source_rel
        if not source.exists():
            missing.append(source_rel)
            continue
        destination = OUTPUT / dest_rel
        full_width = 1600 if "cenario/" in dest_rel or "acervo/" in dest_rel else 1280
        size = optimize(source, destination, full_width, 82)

        # miniatura para cartões
        thumb = OUTPUT / "thumbs" / dest_rel
        optimize(destination, thumb, 720, 78)

        total_in += source.stat().st_size
        total_out += destination.stat().st_size
        print(f"OK  {dest_rel:<46} {size[0]}x{size[1]}  {destination.stat().st_size / 1024:6.0f} KB")

    for source_rel, (box, dest_rel, width, quality) in CROPS.items():
        source = SOURCE / source_rel
        if not source.exists():
            continue
        with Image.open(source) as image:
            image = _flatten(image.crop(box))
            if image.width > width:
                ratio = width / image.width
                image = image.resize((width, round(image.height * ratio)), Image.Resampling.LANCZOS)
            destination = OUTPUT / dest_rel
            destination.parent.mkdir(parents=True, exist_ok=True)
            image.save(destination, "WEBP", quality=quality, method=6)
            thumb = OUTPUT / "thumbs" / dest_rel
            thumb.parent.mkdir(parents=True, exist_ok=True)
            image.save(thumb, "WEBP", quality=78, method=6)
            print(f"CROP {dest_rel:<45} {image.size[0]}x{image.size[1]}  {destination.stat().st_size / 1024:6.0f} KB")

    if missing:
        print("\nNão encontrados:")
        for item in missing:
            print(" -", item)
    print(f"\n{len(MAPPING) - len(missing)} imagens convertidas.")
    print(f"Entrada: {total_in / 1024 / 1024:.1f} MB | WebP: {total_out / 1024 / 1024:.1f} MB")


if __name__ == "__main__":
    main()
