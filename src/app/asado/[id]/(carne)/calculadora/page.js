"use client";

import { calcularCarne, TIPOS_ASADO } from "@/lib/calculadora";
import { useState } from "react";
import styles from "./page.module.css";
import PageHeader from "@/components/PageHeader";
import { Field, Form, Input, Section, Select } from "@/components/ui";

export default function Page() {
  const [form, setForm] = useState({
    tipo: TIPOS_ASADO[0].value,
    totalPersonas: 0,
  });

  const resultado = calcularCarne(form.totalPersonas, form.tipo);

  return (
    <>
      <PageHeader
        title="Calculadora"
        subtitle="Por si necesitas ayuda para calcular cuanto necesitas comprar"
      />

      <div className={styles.content}>
        <Section>
          <Form onSubmit={(e) => e.preventDefault()}>
            <Field label="Tipo de asado:">
              <Select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                options={TIPOS_ASADO}
              />
            </Field>

            <Field label="Cantidad de personas:">
              <Input
                type="number"
                min="0"
                value={form.totalPersonas}
                onChange={(e) =>
                  setForm({ ...form, totalPersonas: Number(e.target.value) })
                }
              />
            </Field>
          </Form>
        </Section>

        <Section title={`Total de ${resultado.totalKg} Kg`}>
          <div className={styles.corteList}>
            {resultado.desglose.map((item) => (
              <div key={item.nombre} className={styles.corteRow}>
                <span className={styles.corteName}>{item.nombre}</span>
                <span className={styles.corteKg}>{item.kg} kg</span>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </>
  );
}
