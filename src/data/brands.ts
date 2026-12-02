/** Local, original brand artwork. Sources and reuse conditions: docs/brand-assets.md. */
export const organizationLogos = {
  webtales: { name: "WebTales", src: "/logos/company/webtales-light.svg", darkSrc: "/logos/company/webtales.svg", width: 3400, height: 1169, plate: "adaptive" },
  "marsa-maroc": { name: "Marsa Maroc", src: "/logos/company/marsa-maroc.png", width: 123, height: 52, plate: "light" },
  derichebourg: { name: "Derichebourg", src: "/logos/company/derichebourg.svg", darkSrc: "/logos/company/derichebourg-dark.svg", width: 154.2, height: 61.3, plate: "adaptive" },
  ensiie: { name: "ENSIIE", src: "/logos/ensiie.png", darkSrc: "/logos/ensiie-dark.svg", width: 292, height: 87, plate: "adaptive" },
  "evry-paris-saclay": { name: "Université Évry Paris-Saclay", src: "/logos/evry-paris-saclay.svg", darkSrc: "/logos/evry-paris-saclay-dark.png", width: 1986.1, height: 1000, plate: "adaptive" },
  bourgogne: { name: "Université de Bourgogne", src: "/logos/bourgogne.png", width: 2560, height: 1565, plate: "light" },
} as const;

export type OrganizationLogoId = keyof typeof organizationLogos;
export const experienceLogoIds: Partial<Record<string, OrganizationLogoId>> = {
  "webtales-product": "webtales", "webtales-portugal": "webtales", "webtales-engineering": "webtales", "marsa-maroc": "marsa-maroc",
};
export const educationLogoIds: Partial<Record<string, OrganizationLogoId>> = {
  ensiie: "ensiie", imsd: "evry-paris-saclay", "burgundy-cs": "bourgogne", "burgundy-maths": "bourgogne",
};

export interface TechnologyLogo { name: string; src: string; darkSrc?: string; width: number; height: number; wordmark?: boolean; href?: string; }
export const technologyLogos: Record<string, TechnologyLogo> = {
  typescript: {"name":"TypeScript","src":"/logos/technology/typescript.svg","width":128,"height":128},
  javascript: {"name":"JavaScript","src":"/logos/technology/javascript.svg","width":128,"height":128},
  vue: {"name":"Vue.js","src":"/logos/technology/vue.svg","width":196,"height":170},
  playwright: {"name":"Playwright","src":"/logos/technology/playwright.svg","width":400,"height":400},
  python: {"name":"Python","src":"/logos/technology/python.svg","width":24,"height":24},
  astro: {"name":"Astro","src":"/logos/technology/astro.svg","darkSrc":"/logos/technology/astro-dark.svg","width":460,"height":160,"wordmark":true,"href":"https://astro.build/"},
  cloudflare: {"name":"Cloudflare","src":"/logos/technology/cloudflare.svg","darkSrc":"/logos/technology/cloudflare-dark.svg","width":109,"height":41,"wordmark":true},
  clerk: {"name":"Clerk","src":"/logos/technology/clerk-light.svg","darkSrc":"/logos/technology/clerk-dark.svg","width":62,"height":18,"wordmark":true},
  scikitlearn: {"name":"scikit-learn","src":"/logos/technology/scikit-learn.svg","width":1251,"height":675,"wordmark":true},
  keras: {"name":"Keras","src":"/logos/technology/keras.png","width":236,"height":232},
  tensorflow: {"name":"TensorFlow","src":"/logos/technology/tensorflow.svg","width":128,"height":128},
  r: {"name":"R","src":"/logos/technology/r.svg","width":724,"height":561},
  nodejs: {"name":"Node.js","src":"/logos/technology/nodejs.svg","width":128,"height":128},
  hono: {"name":"Hono","src":"/logos/technology/hono.svg","width":76,"height":98},
  sqlite: {"name":"SQLite","src":"/logos/technology/sqlite.svg","width":128,"height":128},
  postgresql: {"name":"PostgreSQL","src":"/logos/technology/postgresql.svg","width":128,"height":128},
  mongodb: {"name":"MongoDB","src":"/logos/technology/mongodb.svg","width":128,"height":128},
  docker: {"name":"Docker","src":"/logos/technology/docker.svg","width":128,"height":128},
  graphql: {"name":"GraphQL","src":"/logos/technology/graphql.svg","width":128,"height":128},
  tailwind: {"name":"Tailwind CSS","src":"/logos/technology/tailwindcss.svg","width":128,"height":128},
  vite: {"name":"Vite","src":"/logos/technology/vitejs.svg","width":128,"height":128},
  grpc: {"name":"gRPC","src":"/logos/technology/grpc.svg","width":128,"height":128},
  openapi: {"name":"OpenAPI","src":"/logos/technology/openapi.svg","width":128,"height":128},
  git: {"name":"Git","src":"/logos/technology/git.svg","width":128,"height":128},
};

export function technologyLogoFor(name: string): TechnologyLogo | undefined {
 const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
 const aliases: Record<string, string> = { vuejs: "vue", vue3: "vue", cloudflareworkers: "cloudflare", r2: "cloudflare", cloudflarer2: "cloudflare", tailwindcss: "tailwind", flowablebpmn: "flowable" };
 return technologyLogos[aliases[key] ?? key];
}
