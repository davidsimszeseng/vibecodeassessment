import tseslint from 'typescript-eslint'

// Root-relative URLs ("/foo") skip the app's base path (BASE_PATH in
// vite.config.ts) and 404 when the app is served under a sub-path.
const message =
  'Root-relative URL ignores BASE_PATH. Import the asset (`import logo from "#/assets/logo.svg"`), use <Link>/useNavigate for routes, or wrap the path with withBase() from #/lib/basePath.'
const urlAttrs = '/^(src|srcSet|href|poster|action|formAction|data)$/'
const rootRelative = '/^\\/(?!\\/)/'

export default tseslint.config(
  { ignores: ['.output/', '.nitro/', '.tanstack/', 'dist/', 'node_modules/', 'dynamodb-local/', 'src/routeTree.gen.ts'] },
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { parser: tseslint.parser },
    // Registered only so existing `eslint-disable @typescript-eslint/*`
    // comments resolve; none of its rules are enabled.
    plugins: { '@typescript-eslint': tseslint.plugin },
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules: {
      'no-restricted-syntax': [
        'error',
        // src="/logo.svg", href={"/about"}
        { selector: `JSXAttribute[name.name=${urlAttrs}] > Literal[value=${rootRelative}]`, message },
        { selector: `JSXAttribute[name.name=${urlAttrs}] > JSXExpressionContainer > Literal[value=${rootRelative}]`, message },
        // href={`/items/${id}`}
        { selector: `JSXAttribute[name.name=${urlAttrs}] > JSXExpressionContainer > TemplateLiteral > TemplateElement:first-child[value.raw=${rootRelative}]`, message },
        // head() links/scripts: { rel: 'icon', href: '/favicon.ico' }
        { selector: `Property[key.name=/^(href|src)$/] > Literal.value[value=${rootRelative}]`, message },
        // fetch('/api/foo'), fetch(`/api/${id}`)
        { selector: `CallExpression[callee.name='fetch'] > Literal.arguments:first-child[value=${rootRelative}]`, message },
        { selector: `CallExpression[callee.name='fetch'] > TemplateLiteral.arguments:first-child > TemplateElement:first-child[value.raw=${rootRelative}]`, message },
        // window.location.href = '/foo', location.assign('/foo'), window.open('/foo')
        { selector: `AssignmentExpression[left.property.name='href'] > Literal.right[value=${rootRelative}]`, message },
        { selector: `CallExpression[callee.object.name='location'][callee.property.name=/^(assign|replace)$/] > Literal.arguments:first-child[value=${rootRelative}]`, message },
        { selector: `CallExpression[callee.object.property.name='location'][callee.property.name=/^(assign|replace)$/] > Literal.arguments:first-child[value=${rootRelative}]`, message },
        { selector: `CallExpression[callee.object.name='window'][callee.property.name='open'] > Literal.arguments:first-child[value=${rootRelative}]`, message },
      ],
    },
  },
)
