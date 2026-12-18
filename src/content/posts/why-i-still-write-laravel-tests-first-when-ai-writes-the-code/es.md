---
title: "Por qué sigo escribiendo primero los tests en Laravel aunque la IA escriba el código"
date: "2026-12-16T09:00:00.000Z"
template: "post"
draft: false
lang: es
translationOf: "why-i-still-write-laravel-tests-first-when-ai-writes-the-code"
category: "AI"
tags:
  - "AI"
  - "Laravel"
  - "Testing"
  - "Developer Tools"
description: "Si la IA escribe el código, ¿para qué escribir primero los tests? Una actualización de Laravel de la versión 8 a la 13 con Claude me mostró qué se le escapa a la revisión y qué detectan los tests."
socialImage: "/images/posts/why-i-still-write-laravel-tests-first-when-ai-writes-the-code/cover.jpg"
coverAlt: "Dos paneles de código sobre fondo oscuro. A la izquierda, con la etiqueta tests how it works: un spy de Mockery que comprueba que add() se llamó dos veces; tras el refactor falla. A la derecha, con la etiqueta tests what it does: expect total of 1000 and 2000 to be 3000; tras el refactor pasa."
series:
  slug: "how-to-use-ai"
  order: 11
---

Hace poco actualicé una aplicación Laravel antigua de la versión 8 a la 13, de una en una, mientras Claude escribía la mayor parte del código. Por el camino, algunos tests que ya existían en el proyecto se pusieron en rojo. Los habían escrito mucho antes de la actualización, y fallaban porque el framework había cambiado por debajo. Más tarde, al probar el frontend en la última versión, encontré más errores y añadí tests nuevos para ellos. Sin la suite, no habría visto esos fallos. Si la IA escribe el código, ¿por qué seguir escribiendo primero los tests?

## La revisión no ve el código que se lee bien

Reviso casi todos los commits de Claude. Aun así, se me escapan cosas en el código de la IA. El problema es que se lee bien. El código de la IA parece limpio. Un valor por defecto puede cambiar entre versiones, y el diff sigue pareciendo normal, así que nada en él pide una segunda mirada.

Un test no se fija en cómo se lee el código. Ejecuta el código y compara el resultado con lo que tú decidiste que debía ser. Por eso es la única parte de la revisión que no se deja engañar por un buen estilo. Una actualización lo deja claro, porque cambia mucho código a la vez y necesitas algo que te diga qué se ha roto. Con IA, ese momento llega más a menudo, porque cada hora cambia más código que antes.

## Escribe el test primero y déjalo por escrito

Usaba TDD mucho antes de usar IA, y lo considero obligatorio cuando trabajo con un agente. El agente no lo sabe si no se lo dices. Sin la regla, escribe el código sin tests, o escribe los tests después del código, que es peor.

Un test escrito después del código describe lo que el código ya hace, así que el día que lo escribes no puede demostrar que el código está mal. El orden importa: el test existe primero, y lo ves fallar por el motivo correcto antes de que aparezca ningún código de producción.

Por eso la regla va en `CLAUDE.md` o en `AGENTS.md`, donde el agente la lee al empezar cada sesión. Esta es la regla de TDD de [Truss](https://github.com/albertoarena/laravel-truss), mi paquete open source para Laravel que genera un ER diagram (ERD), un poco acortada:

```markdown
- **TDD is mandatory, and it is an ordering rule, not just a coverage rule.**
  For every change (feature, fix, refactor), in this order: (1) write the
  test, (2) run it and watch it fail for the right reason (red), (3) write
  the implementation to make it pass (green). Writing production code before
  its test is a violation *even if* a passing test is added right afterwards:
  the test must exist and fail first. Never commit implementation without a
  corresponding test.
```

## Nunca dejes que el agente reescriba el test

Una segunda regla se ocupa de los propios tests. Cuando un test falla, la forma más rápida de ponerlo en verde es cambiar el test, y un agente puede hacerlo si la regla no se lo prohíbe.

Yo no lo permito. Si un test falla después de un refactor, quiero hablarlo antes. Un test que falla significa una de dos cosas: el refactor fue más allá de lo acordado, o el test comprobaba algo equivocado. Solo una persona que conozca los criterios de aceptación puede decir cuál de las dos es.

La excepción es un cambio trivial que no modifica la comprobación. Cambiar `$this->assertTrue($count === 1)` por `$this->assertSame(1, $count)` pasa y falla en los mismos casos, y da un mensaje más claro cuando falla. El agente puede hacer ese cambio sin preguntarme.

```markdown
- **Never change an existing test to make it pass.** If an existing test
  fails after a change, stop and report which one and why. Do not edit,
  loosen, skip or delete it. I decide whether the code or the test is wrong. A trivial edit
  that leaves the check unchanged, such as a more precise assertion for the
  same condition, is allowed without asking.
```

## Prueba lo que hace el código, no cómo lo hace

El argumento habitual contra los tests unitarios es que se rompen cada vez que haces un refactor. Eso es cierto para algunos tests, y esos tests comprueban cómo funciona el código en lugar de lo que hace.

Aquí tienes el mismo comportamiento probado de las dos formas, en Pest. La clase suma las líneas de un pedido, y la primera versión pide a una clase auxiliar que haga cada suma.

```php
class TotalCalculator
{
    public function add(int $a, int $b): int
    {
        return $a + $b;
    }
}

class Checkout
{
    public function __construct(private TotalCalculator $totals) {}

    public function total(array $lines): int
    {
        $sum = 0;
        foreach ($lines as $line) {
            $sum = $this->totals->add($sum, $line);
        }

        return $sum;
    }
}

// Cómo: comprueba los pasos que da el código.
it('calls add for each line', function () {
    $totals = Mockery::spy(TotalCalculator::class);

    (new Checkout($totals))->total([1000, 2000]);

    $totals->shouldHaveReceived('add')->twice();
});

// Qué: comprueba el resultado.
it('returns the sum of the lines', function () {
    $checkout = new Checkout(new TotalCalculator);

    expect($checkout->total([1000, 2000]))->toBe(3000);
});
```

Ahora refactoriza `total()` para que sea `return array_sum($lines);`. El resultado es el mismo, pero el primer test falla, porque nunca se llama a `add`. El segundo test sigue pasando, y es el que te dice que el refactor es seguro. Ejecuté las dos versiones para comprobarlo. Por eso importa también la segunda regla: un agente que edita los tests con libertad puede ir aflojándolos hasta que pasen, haga lo que haga el código.

## Si cuesta probarlo, es una señal sobre el diseño

Sebastian Bergmann, creador de PHPUnit, da la misma lección desde el lado del diseño en su artículo [What actually makes code testable?](https://phpunit.expert/articles/what-actually-makes-code-testable.html) (en inglés):

> If code is difficult to test, it is probably not well designed.

En español: si un código es difícil de probar, probablemente no está bien diseñado (traducción mía).

Su idea es que la facilidad de prueba es un objetivo de diseño desde el principio, y no algo que se añade después. Yo lo leo como una razón más para escribir primero los tests cuando un agente escribe el código. Un test escrito primero obliga al agente a producir código que se pueda probar. El código escrito primero y probado después puede ser difícil de probar.

Si has dejado de escribir tests porque la IA hace el trabajo, aun así tienes que comprobar lo que escribió. En <a href="/posts/passing-tests-do-not-make-an-ai-built-app-safe/" target="_blank" rel="noopener">un artículo anterior</a> (en inglés) escribí sobre apps hechas con IA que daban datos privados a personas que nunca habían iniciado sesión, y sobre por qué unos tests que solo hacen las peticiones como propietario no lo detectarían.

Una suite que comprueba lo que hace el código, y que el agente no puede reescribir, responde a más de esas preguntas. Pon la regla en tu `CLAUDE.md` hoy. Luego, tras el próximo cambio grande, ejecuta los tests de un proyecto antiguo y mira cuáles se ponen en rojo.
