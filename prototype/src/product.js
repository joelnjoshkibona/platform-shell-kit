/* ---------------------------------------------------------------- PRODUCT: the only file a product edits for branding.
   Everything else in src/ is the platform shell (locked by the platform decisions in docs/PLATFORM_DECISIONS.md). */
const PRODUCT = {
  name: 'Bootbox',              // shown in the sidebar, sign-in, curtain and page titles
  tagline: 'The admin shell, with forms as its worked example',
  subtitle: null,               // P179: optional short line under the name in the sidebar ('Claims and policies')
  icon: 'ClipboardList',        // Lucide icon next to the name, used when there is no logo
  logo: null,                   // P48: optional inline 24×24 SVG in currentColor (sidebar, sign-in, curtain, favicon)
  logoScale: 1,                 // P181: how large the mark is drawn in its square, 1 to 1.5 (a wide mark needs more)
  wideLogo: null,               // P181: optional wide logo (inline SVG in currentColor, name included) in place of the mark and the name at sign-in
  wideLogoColor: null,          // P181: optional version of it with its own colors, used only on a plain background
  loader: null,                 // P114: optional { page, boot }: inline SVGs that replace the curtain's ring (page change; first load + phone splash).
                                //   One color (currentColor, its opacities; cut-outs in var(--cut)), motion as CSS inside the SVG, no script.
  domain: 'bootbox.uzasystems.com',        // P179: the web address, in copied links and before an organization's address
  listView: null,               // P179: the view every list starts in on a wide screen: 'full', 'fit' or 'cards' (null: fit)
  city: 'Dar es Salaam',        // footer
  storageKey: 'bootbox',        // prefix for localStorage keys (theme, list views, recent searches, last accent)
  accent: 'teal',               // default brand color: a preset key or '#rrggbb' (P46); the tokens in builder.html are its values
  signin: {                     // P48: the sign-in brand panel (wide screens)
    headline: 'Assessments and surveys your teams can trust.',
    points: [['Timer', 'Timed sections the server keeps honest'], ['ShieldCheck', 'Full screen, one tab, no copy and paste'], ['ChartBarBig', 'Live results, filters and Excel export']],
    art: 'ExampleSignInArt',    // a registered component, or null for none
    layout: 'right',            // P181: where the form is: 'right', 'left', 'center' (no card) or 'card' (centered on a see-through card)
    ground: 'brand',            // P181: behind a centered form: 'brand' (the brand color) or 'plain' (the page's own background)
    line: null,                 // P181: optional { foot, fill }: the product's own line drawing, inline SVGs in currentColor
    logo: 'ink',                // P181: on a plain background: 'ink' (one color) or 'color' (wideLogoColor)
    lineAt: 'foot',             // P181: 'foot' (thin, under the form), 'fill' (large, behind it) or 'off'
  },
  looks: null,                  // P181, prototype only: { accents: [[label, color]], taglines: [text] } to try in the Screens panel
};
