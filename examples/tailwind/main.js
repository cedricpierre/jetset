import {
    Application,
    Box,
    Button,
    Column,
    Form,
    Input,
    Label,
    Paragraph,
    reactive,
    Title,
} from '@jetset/jetset'

const status = reactive('')
const inputClasses =
    'w-full rounded-lg border border-slate-400 px-3 py-2.5 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600'

const card = new Box([
    new Title('Connexion').class('text-2xl font-bold tracking-tight'),
    new Paragraph('Exemple Jetset avec Tailwind CSS.').class(
        'mt-2 mb-6 text-sm text-slate-600',
    ),
    new Form([
        new Column([
            new Label('Adresse e-mail').class(
                'grid gap-1.5 text-sm font-medium',
            ),
            new Input('email')
                .type('email')
                .autocomplete('username')
                .placeholder('vous@exemple.fr')
                .required()
                .class(inputClasses),
        ]).class('gap-2'),
        new Column([
            new Label('Password').class('grid gap-1.5 text-sm font-medium'),
            new Input('password')
                .type('password')
                .autocomplete('current-password')
                .required()
                .class(inputClasses),
        ]).class('gap-2'),
        new Button('Log in')
            .type('submit')
            .class(
                'w-full cursor-pointer rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
            ),
    ])
        .class('grid gap-4')
        .on('submit', (event) => {
            event.preventDefault()
            event.currentTarget.reset()
            status.value = 'success'
        }),
    new Paragraph(status)
        .attr('role', 'status')
        .class(
            'p-4 border-2 border-green-500 bg-green-100 text-green-800 rounded-lg mt-10',
        )
        .when(() => status.value === 'success'),
    new Paragraph('An error occured')
        .class(
            'p-4 border-2 border-red-500 bg-red-100 text-red-800 rounded-lg mt-10',
        )
        .when(() => status.value === 'error'),
]).class(
    'w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8',
)

new Application(
    new Box([
        card,
    ]).class(
        'grid min-h-screen place-items-center bg-slate-100 p-4 text-slate-900',
    ),
).mount('#app')
