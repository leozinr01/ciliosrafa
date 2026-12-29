// =====================================================================
//  MÍDIAS LOCAIS — a forma mais fácil de colocar os vídeos/fotos da Rafa.
//  1) Jogue os arquivos nas pastas:
//        public/videos/   (vídeos .mp4)
//        public/fotos/    (imagens .jpg/.png)
//  2) Liste-os aqui embaixo. Pronto — aparecem no site.
//  (A galeria do banco de dados, se tiver, tem prioridade sobre esta lista.)
//
//  >>> As imagens atuais são TEMPORÁRIAS (banco de fotos livre de direitos),
//      só para o site não ficar vazio. Troque pelos arquivos da Rafaella. <<<
// =====================================================================

// Vídeo que roda de fundo no topo da Home (a "animação" dela trabalhando).
// Quando tiver o vídeo dela, coloque em public/videos/hero.mp4 — ele tem
// prioridade sobre a imagem abaixo.
export const HERO_VIDEOS = [
  '/videos/hero.mp4',
]

// Imagem de fundo do topo (usada enquanto não houver vídeo).
export const HERO_IMAGE = '/fotos/hero.jpg'
export const HERO_POSTER = '/fotos/hero.jpg'

// Galeria de trabalhos (antes/depois, processos, resultados).
// type: 'video' ou 'image'. 'poster' é opcional (só para vídeos).
export const GALLERY = [
  { type: 'image', src: '/fotos/g1.jpg', title: 'Volume & Alongamento' },
  { type: 'image', src: '/fotos/g2.jpg', title: 'Olhar Marcante' },
  { type: 'image', src: '/fotos/g3.jpg', title: 'Design de Sobrancelhas' },
]
