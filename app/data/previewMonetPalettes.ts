export type PreviewWallpaperId = 'golden-coast' | 'alpine-dawn' | 'sakura-dusk' | 'misty-forest'
export type PreviewMonetScheme = 'tonal-spot' | 'neutral' | 'vibrant' | 'expressive'
export type PreviewCssVars = Record<string, string>

export interface PreviewWallpaperMeta {
  id: PreviewWallpaperId
  src: string
  dotGradient: string
  schemes: Record<PreviewMonetScheme, { light: PreviewCssVars; dark: PreviewCssVars }>
}

const PALETTE_KEYS = [
  '--el-color-primary',
  '--el-color-primary-light-3',
  '--el-color-primary-light-5',
  '--el-color-primary-light-7',
  '--el-color-primary-light-8',
  '--el-color-primary-light-9',
  '--el-color-primary-dark-2',
  '--le-on-primary',
  '--el-bg-color',
  '--el-bg-color-page',
  '--el-bg-color-overlay',
  '--el-fill-color-blank',
  '--el-fill-color-lighter',
  '--el-fill-color-light',
  '--el-fill-color-dark',
  '--el-border-color',
  '--el-border-color-light',
  '--el-text-color-primary',
  '--el-text-color-regular',
  '--el-text-color-secondary',
] as const

function unpackPalette(packed: string): PreviewCssVars {
  const vars: PreviewCssVars = {}
  for (let i = 0; i < PALETTE_KEYS.length; i++) {
    vars[PALETTE_KEYS[i]!] = `#${packed.slice(i * 6, i * 6 + 6)}`
  }
  return vars
}

export const STATIC_DEFAULT_THEME: {
  light: PreviewCssVars
  dark: PreviewCssVars
} = {
  light: unpackPalette(
    'f5b800f8cd4dfadc80fceab3fdf1ccfef8e6c49300fffffffffffff2f3f5fffffffffffffafafaf5f7faebedf0dcdfe6e4e7ed303133606266909399',
  ),
  dark: unpackPalette(
    'f5b800b58a098a6c105f4d164a3e19342e1cf7c6331f1f1f1f1f1f0a0a0a1d1e1f1f1f1f1d1d1d26272739393a4c4d4f414243e5eaf3cfd3dca3a6ad',
  ),
}

const PACKED_WALLPAPERS: readonly {
  id: PreviewWallpaperId
  dotGradient: string
  schemes: Record<PreviewMonetScheme, readonly [string, string]>
}[] = [
  {
    id: 'golden-coast',
    dotGradient: 'linear-gradient(145deg, #f3d7a3, #966b32)',
    schemes: {
      'tonal-spot': [
        '7f571e8e6a38bfa889e9ddd0f0e5daf6ede5664618fff7f3fff8f4fff1e5fff8f4fffffffff1e5fbebddf1e0cfbfaf9fc9baac3b3125695d50716557',
        'ebbf89d3ab7a715b40403323352a1d2b2217eec99b573a111f1810120d08261e151f18102d2419342a1f453d335146394a3f33f4e3d1b8a999a99a8a',
      ],
      neutral: [
        '685c507a6f64b3aaa3e5ddd9ece5e1f3ede9534a40fff6f0fef8f5f9f2eefef8f5fffffff9f2eef4ece8e9e1dbb8b1abc3bcb636322e635e596b6661',
        'd4c4b4beafa1665d56393430302c28272320dacdbf493e331c19170f0e0c221f1c1c1917292521302b27413e3b4c474345403cece4deb1aaa4a29b95',
      ],
      vibrant: [
        '8051008f651cc0a375e9d9c2f0e1cef6eada664100fff0e3fff5eaffeed8fff5eaffffffffeed8ffe5bbffd793cba86bd3b47e3f2b007257227a5f29',
        'ffb95be5a6507c582447310f3c290a312105ffc4745b3900241700160c002c1d002417003423003c29004b3b205d4410543d0effe1b2c9a669b9975c',
      ],
      expressive: [
        '85550094691dc2a77aeadccbf0e4d7f6ede36a4400fff7f3fff8f4fff1e5fff8f4fffffffff1e5ffebd6ffddb6d8aa70deb684492c007c582685602d',
        'ffd29de5bb8a7d613f49341a3e2b1233210affd9ac6c4400261601170c012f1c022616013721023f27034d3a235d431f553c1affe0bfc9a579b9966b',
      ],
    },
  },
  {
    id: 'alpine-dawn',
    dotGradient: 'linear-gradient(145deg, #9ecbe5, #2b5a78)',
    schemes: {
      'tonal-spot': [
        '2b658043778f91b0bfd4e1e8dfe8eee9f0f4225166f3fafff7fafdf0f4f8f7fafdfffffff0f4f8e9eff3dce4eaabb3b9b6bec32c343858606560686d',
        'a3cce392b7cb4d616d2b363e242e341d252ab1d4e7194558141a1e0b0f111a2024141a1e1f272b252d32383f4341494e3a4247dee7eda4acb2959da3',
      ],
      neutral: [
        '585f646c7176aaacafdfdfe0e7e7e7f0eeef464c50f1f9fefbf9f9f5f3f3fbf9f9fffffff5f3f3efedeee2e2e4b1b2b3bcbdbe3133345e5f61666769',
        'c0c7cdacb2b85c5f623436372b2d2f232426c9cfd53a4146191a1b0e0e0f1e2021191a1b2426272a2c2e3e3f404648493f4142e5e5e7aaabac9b9c9d',
      ],
      vibrant: [
        '0063831d759279adc1c8deead4e5f0e0edf6004f69e6f5fff1f7ffe6f2fff1f7ffffffffe6f2ffd5ebffbee1ff8bb2d09abcd700324b395f7b416783',
        '68cfff5cbae62a648011394e0b30430627397fd6ff00445b001c2c00101b002235001c2c00293e002f48254152244c661f455dcfe9ff89b0ce7aa1be',
      ],
      expressive: [
        '0067881e79967bb1c4cce1ebd8e8f1e5f0f700526df3fafff6faffebf5fff6faffffffffebf5ffe0f0ffc9e6ff8fb7d69ec1dc0236503b6380436b88',
        'bae6ffa4cee54d6c7f223b4b193141102736c4eaff005773051b29031019072232051b2909283b0b2f44294050304b5f2a4457cfe9ff93aec6849fb6',
      ],
    },
  },
  {
    id: 'sakura-dusk',
    dotGradient: 'linear-gradient(145deg, #f6c4cf, #a66271)',
    schemes: {
      'tonal-spot': [
        '8a4d5898626bc5a3a8ebdbdcf1e3e4f7ecec6e3e46fff7f7fff8f7fff0f1fff8f7fffffffff0f1fde9ebf4dddfc2adafcbb8ba3d2f316c5b5d746365',
        'f6b6bfdca3ab76575b43303338282a2e2122f7c1c960333b211718130c0d281d1e21171830222436292a483b3c5444464c3d3ff7e0e2bba6a8ab9799',
      ],
      neutral: [
        '6b5a5c7d6d6fb5a9aae6ddddede5e4f5edec56484afff6f5fff8f7faf2f1fff8f7fffffffaf2f1f5ececeae0e0b9b0b0c4bbbb373131645d5e6c6566',
        'd6c2c3c0aeaf665d5d3a3434302c2c272323dccbcc4b3d3e1c1919100e0e231f1f1c19192a2525312b2b423d3d4d4647463f40ede3e3b2a9a9a39a9a',
      ],
      vibrant: [
        'af1f4ab9395fd78aa0f1d0d9f5dae1f9e5ea8c193bffeff0fff4f6ffecf1fff4f6ffffffffecf1ffe0eaffd1e1d89cb3dea9bd4a21347e4d61865469',
        'ff8ba0e77b91853c53541d344a162d401027ff9cae63002334081f2302123d0d2534081f46122c4f1733592e43673a4d5f3346ffdde8d69ab1c58ba2',
      ],
      expressive: [
        '9c4154a85768ce9da6eed9dbf3e2e3f8ebec7d3443fff7f7fff8f7fff0effff8f7fffffffff0efffe9e8ffdad9e6a09feaadac532425884f4f915757',
        'ffbac4e6a6af8055594e2d2e432426391c1dffc4cd6e303c2c12121b09093517172c12123e1b1c472021523737663d3c5d3736ffdeddd49d9cc38e8d',
      ],
    },
  },
  {
    id: 'misty-forest',
    dotGradient: 'linear-gradient(145deg, #b5cfa5, #3d5d33)',
    schemes: {
      'tonal-spot': [
        '4867395d794fa1b195dbe1d2e4e8dbedf0e43a522eecffdcf9faf1f2f5eaf9faf1fffffff2f5eaecefe3dfe5d6aeb4a6b9bfb12e342a5b615663695d',
        'b3cfa1a0b99055634c30382b282f2420261cbed6af2f4624171b140c0f0a1c2119171b1422271e282e243c4037444a3f3d4339e2e7d9a7ada0989e91',
      ],
      neutral: [
        '5b60556e7268acada6e1dfdbe9e7e3f1eeeb494d44f5faecfcf9f6f6f3f0fcf9f6fffffff6f3f0f0eeeae3e3ddb2b2adbdbdb832332f5f5f5b676763',
        'c3c8bbafb3a75d60593436322c2d2a232422ccd0c53d4238191a180e0e0d1f201d191a182526232b2d293e3f3c47484540413ee6e5e0ababa69c9c97',
      ],
      vibrant: [
        '27730040841b91b972d6e7bce1eec8ebf5d31f5c00fffffffaffe3f3ffccfaffe3fffffff3ffcce9fcb4dbf1a1b0c086bbc994303c105c6a39647240',
        '95fb6886e05c48762a29411122350b1c2a06a5fc7f1e5e00141d000a1000192300141d001e2a002430003a4421404d1f39461ae5f5b7a2b17993a26b',
      ],
      expressive: [
        '376b214d7d3991b584cce6c5d5edcedef5d82c561aecffdcebffe6dffbdbebffe6ffffffdffbdbd6f7d2c3edc194bc93a1c69f163a1b4368444b704b',
        'e3ffd0c9e4b961775b2e412c233622182b19e7ffd74366320b1d0d0511060f24110b1d0d122b151632192e432f344e352e472fcfeecb95b39386a485',
      ],
    },
  },
]

export const PREVIEW_WALLPAPERS: PreviewWallpaperMeta[] = PACKED_WALLPAPERS.map((wp) => ({
  id: wp.id,
  src: `/wallpapers/${wp.id}.webp`,
  dotGradient: wp.dotGradient,
  schemes: {
    'tonal-spot': {
      light: unpackPalette(wp.schemes['tonal-spot'][0]),
      dark: unpackPalette(wp.schemes['tonal-spot'][1]),
    },
    neutral: {
      light: unpackPalette(wp.schemes.neutral[0]),
      dark: unpackPalette(wp.schemes.neutral[1]),
    },
    vibrant: {
      light: unpackPalette(wp.schemes.vibrant[0]),
      dark: unpackPalette(wp.schemes.vibrant[1]),
    },
    expressive: {
      light: unpackPalette(wp.schemes.expressive[0]),
      dark: unpackPalette(wp.schemes.expressive[1]),
    },
  },
}))
