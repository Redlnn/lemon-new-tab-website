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
  '--el-fill-color-darker',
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
    'f5b800f8cd4dfadc80fceab3fdf1ccfef8e6c49300fffffffffffff2f3f5fffffffffffffafafaf5f7faebedf0e6e8ebdcdfe6e4e7ed303133606266909399',
  ),
  dark: unpackPalette(
    'f5b800b58a098a6c105f4d164a3e19342e1cf7c6331f1f1f1f1f1f0a0a0a1d1e1f1f1f1f1d1d1d26272739393a4242434c4d4f414243e5eaf3cfd3dca3a6ad',
  ),
}

// Extracted directly via lemon-new-tab's monet.ts + monet.worker.ts + monetScheme.ts (MD3 2025) in Chromium
const PACKED_WALLPAPERS: readonly {
  id: PreviewWallpaperId
  dotGradient: string
  schemes: Record<PreviewMonetScheme, readonly [string, string]>
}[] = [
  {
    id: 'golden-coast',
    dotGradient: 'linear-gradient(145deg, #efbd8c, #825522)',
    schemes: {
      'tonal-spot': [
        '82552291693bc1a78beadcd0f0e4dbf6ede568441bfff7f3fff8f4fff1e7fff8f4fffffffff1e7fcebdef2dfcfead7c7c0afa0c9baad3c30266a5d50726558',
        'efbd8cd6a97d735a42413224372a1e2c2217f1c79d5a3913201810120d08271e152018102e241a352a20463c334f443b52463a4b3f34f5e2d2b9a899aa998b',
      ],
      neutral: [
        '695c507b6f64b4aaa3e5ddd9ede5e1f4ede9544a40fff6f1fff8f5f9f2effff8f5fffffff9f2eff4ece8eae1dbe2d8d2b8b0abc3bbb636322e645e5a6c6662',
        'd5c3b5bfafa2665d563a3430302c28272320dbccc0493e341c1917100e0d221f1c1c1917292521302b27423e3b4a46434c474345403cede4deb1aaa4a29b95',
      ],
      vibrant: [
        '854f0094631cc2a276ead9c4f0e1d0f6e9db6a3f00fff0e5fff5ecffeedbfff5ecffffffffeedbffe4c2ffd69fffcc82cfa66cd6b27f422a007656237e5e2a',
        'ffad4ee59b457d521f492e0c3e2709331f05ffb969573200261600170c002e1c002616003622003e27004d3b21564329604211573b0effe1bacda46abc955d',
      ],
      expressive: [
        '8a520098661dc5a57aebdccbf1e4d7f7ece36e4200fff7f3fff8f4fff1e3fff8f4fffffffff1e3ffebd3ffddb1ffd396d5ab6fdbb783472d007a592583612c',
        'ffc78ee5b27d7c5d394833183d2a11322209ffcf9f693d00251701170c012d1c012517013622013e28024c3b2255432a5c441e543d1affe1bac7a678b7976a',
      ],
    },
  },
  {
    id: 'alpine-dawn',
    dotGradient: 'linear-gradient(145deg, #a5cce5, #2e6582)',
    schemes: {
      'tonal-spot': [
        '2e658246779193afc0d5e0e8dfe7eee9eff4255168f4f9fff7f9fdf0f4f9f7f9fdfffffff0f4f9e9eef4dce3ead3dbe2abb3b9b6bec32c333958606660686e',
        'a5cce594b7cd4f616e2c363e252e341e252ab3d4e91c4459151a1e0b0f111a2025151a1e1f272c262d32393f4341474c41494e3a4247dfe6eda4acb3959da4',
      ],
      neutral: [
        '585f656c7177aaacafdfdfe0e7e7e7f0eeef464c51f2f8fffbf9f9f5f3f4fbf9f9fffffff5f3f4efedeee2e2e4d9dadcb1b2b3bcbdbe3133345e5f61666769',
        'c1c7cdadb2b85c5f623436372b2d2f232426cacfd53a4146191a1b0e0e0f1e2021191a1b2426272a2c2e3e3f4046474847484a404143e5e5e7ababad9c9c9e',
      ],
      vibrant: [
        '0062871d749579adc3c9deebd5e5f1e1edf7004e6ce8f4fff2f7ffe7f2fff2f7ffffffffe7f2ffd7eaffc1e0ffb0d9ff8eb1d29dbcd906314d3c5f7c446784',
        '59c6ff4eb1e6245f820e364f0a2e4505253b72cfff003d56001b2e000f1d002237001b2e002841002f4b2640542e485c274b6721445ed2e8ff8cafd07da0c0',
      ],
      expressive: [
        '00668c1e789a7cb0c6cde0ebd9e7f1e6eff7005270f4f9fff7f9ffecf4fff7f9ffffffffecf4ffe2efffcce5ffbcdeff91b6d8a0c0de0835523e6281466a89',
        'b8e3ffa3cbe54e6b7f233b4c1a3141122737c3e7ff005475071b2a030f1a092133071b2a0c283c0e2e452c4050344859314a602b4358d2e8ff94aec7859fb7',
      ],
    },
  },
  {
    id: 'sakura-dusk',
    dotGradient: 'linear-gradient(145deg, #f6b6bf, #8a4d58)',
    schemes: {
      'tonal-spot': [
        '8a4d5898626bc5a3a8ebdbdcf1e3e4f7ecec6e3e46fff7f7fff8f7fff0f1fff8f7fffffffff0f1fde9ebf4dddfebd5d7c2adafcbb8ba3d2f316c5b5d746365',
        'f6b6bfdca3ab76575b43303338282a2e2122f7c1c960333b211718130c0d281d1e21171830222436292a483b3c5043445444464c3d3ff7e0e2bba6a8ab9799',
      ],
      neutral: [
        '6a5a5c7c6d6fb5a9aae6ddddede5e4f5edec55484afff6f5fff8f7faf2f2fff8f7fffffffaf2f2f5ececeae0e0e2d7d8b9b0b0c4bbbb373132645d5e6c6566',
        'd6c2c3c0aeaf665d5d3a3434302c2c272323dccbcc4b3d3e1c1919100e0e231f1f1c19192a2525312b2b423d3d4a45454d4647463f40ede3e3b2a9a9a39a9a',
      ],
      vibrant: [
        'af1e4cb93860d789a1f1d0d9f5dae2f9e5ea8c183dffeff0fff4f6ffecf1fff4f6ffffffffecf1ffe0eaffd1e1ffc4dbd89cb4dea9be4a21347d4d6286546a',
        'ff8ba1e77b91853c53541d344a162d401027ff9caf63002434081f2202133d0d2634081f46122d4f1734592e4361374b673a4e5f3347ffdde8d59ab2c48ba3',
      ],
      expressive: [
        '9c4155a85768ce9da6eed9dbf3e2e4f8ebec7d3444fff7f7fff8f7fff0effff8f7fffffffff0efffe9e8ffdad9ffcecde6a0a0eaadad532425884f50915757',
        'ffbac4e6a6af8055594e2d2e432426391c1dffc4cd6e303d2c12121b09093517172c12123e1b1c4720215237375a3f3f663d3d5d3737ffdeddd49d9dc38e8e',
      ],
    },
  },
  {
    id: 'misty-forest',
    dotGradient: 'linear-gradient(145deg, #aed0a6, #42683e)',
    schemes: {
      'tonal-spot': [
        '42683e587a549db198d9e1d3e2e8dcebf0e5355332eaffe2f8faf2f1f5ebf8faf2fffffff1f5ebebf0e5dee5d8d5dccfadb4a8b8bfb32e342b5a615762695f',
        'aed0a69cba9553634f2e382c272f251f261ebad7b32b4728161b150c0f0b1c211a161b1521281f272e253b4038434840434a403c433ae1e8daa6ada1979e92',
      ],
      neutral: [
        '5a60576d726aabada7e0dfdbe9e7e3f1eeeb484d46f4faedfcf9f6f5f3f0fcf9f6fffffff5f3f0efeeeae3e3dedadad5b2b2aebdbdb93133305e5f5c666764',
        'c2c8bdaeb3a95d605a3436322c2d2a232422cbd0c73c4239191a180e0e0d1f201e191a182526232b2d293e3f3c46474447484540413ee6e6e1ababa79c9c98',
      ],
      vibrant: [
        '006b181b7d306fb57db8e6bfc3edc9cef5d3005613d1ffc8deffe1cafdd3deffe1ffffffcafdd3bef5c9acebbaa1e4b08cb79598c2a00c361d3c6447446c4e',
        '7bfe7b6ce36e31783814431e0e3818072c138ffe8f006015001f0c001205002610001f0c002d1400341824462f2c4e3728503422492ec8f6d08ab5937ba684',
      ],
      expressive: [
        '296c2b407e428ab68bc9e6cad3edd3dcf5dd215622eaffe2eaffeadcfce0eaffeaffffffdcfce0d2f7d7bfeec7b2e7bc8fbd989dc7a40e3a203e6849467051',
        'ecffe4d1e4ca6378642c4231213726162c1cefffe83c6939081e0f0411070b2414081e0f0e2b1811321d2b4332334c39314e382b4732cceed092b39883a489',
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
