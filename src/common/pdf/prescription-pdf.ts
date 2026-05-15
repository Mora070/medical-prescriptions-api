import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

export async function generatePrescriptionPdf(
    prescription: any,
): Promise<Buffer> {
    return new Promise(async (resolve, reject) => {
        const doc = new PDFDocument({
            margin: 0,
            size: 'A4',
        });

        const chunks: Buffer[] = [];

        doc.on('data', (chunk) => chunks.push(chunk));

        doc.on('end', () => {
            resolve(Buffer.concat(chunks));
        });

        doc.on('error', reject);

        // ─────────────────────────────────────
        // COLORS
        // ─────────────────────────────────────

        const W = 595.28;

        const violet = '#4c3fa0';

        const white = '#ffffff';

        const gray50 = '#f8f8f8';

        const gray300 = '#d1d5db';

        const gray500 = '#6b7280';

        const gray900 = '#111827';

        const amber = '#f59e0b';

        const amberBg = '#fef9ec';

        const amberText = '#92600a';

        const green = '#22c55e';

        const yellow = '#facc15';

        const padding = 40;

        // ─────────────────────────────────────
        // HEADER
        // ─────────────────────────────────────

        doc.rect(0, 0, W, 72).fill(violet);

        // Icon box

        // App title
        doc
            .fontSize(13)
            .font('Helvetica-Bold')
            .fillColor(white)
            .text(
                'MedPrescriptions',
                padding + 46,
                22,
            );

        doc
            .fontSize(9)
            .font('Helvetica')
            .fillColor('rgba(255,255,255,0.7)')
            .text(
                'Receta Médica Electrónica',
                padding + 46,
                38,
            );

        // Code
        doc
            .fontSize(9)
            .font('Helvetica')
            .fillColor('rgba(255,255,255,0.7)')
            .text(
                'Código',
                W - padding - 160,
                18,
                {
                    width: 160,
                    align: 'right',
                },
            );

        doc
            .fontSize(11)
            .font('Helvetica-Bold')
            .fillColor(white)
            .text(
                prescription.code,
                W - padding - 160,
                30,
                {
                    width: 160,
                    align: 'right',
                },
            );

        // Status badge
        const badgeColor =
            prescription.status === 'consumed'
                ? green
                : yellow;

        const badgeText =
            prescription.status === 'consumed'
                ? 'Consumida'
                : 'Pendiente';

        doc
            .roundedRect(
                W - padding - 78,
                50,
                78,
                18,
                9,
            )
            .fill(badgeColor);

        doc
            .fontSize(9)
            .font('Helvetica-Bold')
            .fillColor(white)
            .text(
                badgeText,
                W - padding - 78,
                55,
                {
                    width: 78,
                    align: 'center',
                },
            );

        // ─────────────────────────────────────
        // DATE BAR
        // ─────────────────────────────────────

        doc.rect(0, 72, W, 28).fill(gray50);

        doc
            .moveTo(0, 100)
            .lineTo(W, 100)
            .strokeColor(gray300)
            .lineWidth(0.5)
            .stroke();

        doc
            .fontSize(9)
            .font('Helvetica')
            .fillColor(gray500)
            .text('Emisión', padding, 80);

        doc
            .fontSize(9)
            .font('Helvetica-Bold')
            .fillColor(gray900)
            .text(
                new Date(
                    prescription.createdAt,
                ).toLocaleString('es-CO'),
                padding + 42,
                80,
            );

        doc
            .fontSize(9)
            .font('Helvetica')
            .fillColor(gray500)
            .text(
                'Consumo',
                padding + 220,
                80,
            );

        doc
            .fontSize(9)
            .font('Helvetica-Bold')
            .fillColor(gray900)
            .text(
                prescription.consumedAt
                    ? new Date(
                        prescription.consumedAt,
                    ).toLocaleString('es-CO')
                    : '—',
                padding + 270,
                80,
            );

        // ─────────────────────────────────────
        // HELPERS
        // ─────────────────────────────────────

        function drawCard(
            x: number,
            y: number,
            w: number,
            h: number,
        ) {
            doc
                .roundedRect(x, y, w, h, 6)
                .fillAndStroke(gray50, gray300);
        }

        function sectionLabel(
            text: string,
            x: number,
            y: number,
        ) {
            doc
                .fontSize(8)
                .font('Helvetica-Bold')
                .fillColor(gray500)
                .text(text.toUpperCase(), x, y, {
                    characterSpacing: 0.5,
                });
        }

        // ─────────────────────────────────────
        // PATIENT + DOCTOR
        // ─────────────────────────────────────

        const cardY = 116;

        const cardH = 64;

        const cardW =
            (W - padding * 2 - 12) / 2;

        // Patient
        drawCard(
            padding,
            cardY,
            cardW,
            cardH,
        );

        sectionLabel(
            'Paciente',
            padding + 12,
            cardY + 12,
        );

        doc
            .fontSize(13)
            .font('Helvetica-Bold')
            .fillColor(gray900)
            .text(
                prescription.patient?.user
                    ?.name ?? 'Paciente',
                padding + 12,
                cardY + 30,
            );

        // Doctor
        const doctorX =
            padding + cardW + 12;

        drawCard(
            doctorX,
            cardY,
            cardW,
            cardH,
        );

        sectionLabel(
            'Doctor',
            doctorX + 12,
            cardY + 12,
        );

        doc
            .fontSize(13)
            .font('Helvetica-Bold')
            .fillColor(gray900)
            .text(
                prescription.author?.user
                    ?.name ?? 'Doctor',
                doctorX + 12,
                cardY + 30,
            );

        doc
            .fontSize(10)
            .font('Helvetica')
            .fillColor(gray500)
            .text(
                prescription.author
                    ?.specialty ??
                'Especialidad',
                doctorX + 12,
                cardY + 46,
            );

        // ─────────────────────────────────────
        // MEDICINES TABLE
        // ─────────────────────────────────────

        const tableY =
            cardY + cardH + 20;

        sectionLabel(
            'Medicamentos',
            padding,
            tableY,
        );

        const tableHeaderY =
            tableY + 16;

        doc
            .rect(
                padding,
                tableHeaderY,
                W - padding * 2,
                22,
            )
            .fill(gray50);

        doc
            .moveTo(padding, tableHeaderY)
            .lineTo(
                W - padding,
                tableHeaderY,
            )
            .strokeColor(gray300)
            .lineWidth(0.5)
            .stroke();

        doc
            .moveTo(
                padding,
                tableHeaderY + 22,
            )
            .lineTo(
                W - padding,
                tableHeaderY + 22,
            )
            .strokeColor(gray300)
            .lineWidth(0.5)
            .stroke();

        const cols = [
            padding + 8,
            padding + 180,
            padding + 260,
            padding + 340,
        ];

        const headers = [
            'Medicamento',
            'Dosis',
            'Cantidad',
            'Indicaciones',
        ];

        headers.forEach((header, i) => {
            doc
                .fontSize(8)
                .font('Helvetica-Bold')
                .fillColor(gray500)
                .text(
                    header,
                    cols[i],
                    tableHeaderY + 7,
                );
        });

        prescription.items?.forEach(
            (item: any, idx: number) => {
                const rowY =
                    tableHeaderY +
                    22 +
                    idx * 40;

                if (idx % 2 === 0) {
                    doc
                        .rect(
                            padding,
                            rowY,
                            W - padding * 2,
                            40,
                        )
                        .fill(white);
                }

                doc
                    .moveTo(
                        padding,
                        rowY + 40,
                    )
                    .lineTo(
                        W - padding,
                        rowY + 40,
                    )
                    .strokeColor(gray300)
                    .lineWidth(0.5)
                    .stroke();

                // Medicine name
                doc
                    .fontSize(11)
                    .font('Helvetica-Bold')
                    .fillColor(gray900)
                    .text(
                        item.name,
                        cols[0],
                        rowY + 7,
                    );

                // Dosage
                doc
                    .fontSize(10)
                    .font('Helvetica')
                    .fillColor(gray900)
                    .text(
                        item.dosage ?? '—',
                        cols[1],
                        rowY + 12,
                    );

                // Quantity
                doc
                    .fontSize(10)
                    .font('Helvetica')
                    .fillColor(gray900)
                    .text(
                        String(
                            item.quantity ?? '—',
                        ),
                        cols[2],
                        rowY + 12,
                    );

                // Instructions
                doc
                    .fontSize(9)
                    .font('Helvetica')
                    .fillColor(gray500)
                    .text(
                        item.instructions ??
                        'Sin indicaciones',
                        cols[3],
                        rowY + 12,
                        {
                            width: 150,
                        },
                    );
            },
        );

        const itemCount =
            prescription.items?.length ?? 1;

        const afterTableY =
            tableHeaderY +
            22 +
            itemCount * 40 +
            16;

        // ─────────────────────────────────────
        // NOTES
        // ─────────────────────────────────────

        if (prescription.notes) {
            doc
                .rect(
                    padding,
                    afterTableY,
                    3,
                    44,
                )
                .fill(amber);

            doc
                .rect(
                    padding + 3,
                    afterTableY,
                    W - padding * 2 - 3,
                    44,
                )
                .fill(amberBg);

            doc
                .fontSize(8)
                .font('Helvetica-Bold')
                .fillColor(amberText)
                .text(
                    'NOTAS',
                    padding + 14,
                    afterTableY + 8,
                );

            doc
                .fontSize(11)
                .font('Helvetica')
                .fillColor(amberText)
                .text(
                    prescription.notes,
                    padding + 14,
                    afterTableY + 20,
                    {
                        width:
                            W -
                            padding * 2 -
                            24,
                    },
                );
        }

        const afterNotesY =
            afterTableY +
            (prescription.notes
                ? 60
                : 0);

        // ─────────────────────────────────────
        // QR + SIGNATURE
        // ─────────────────────────────────────

        const qrDataUrl = await QRCode.toDataURL(
            prescription.code,
        );

        const signY =
            afterNotesY + 16;

        // QR placeholder
        doc.roundedRect(padding, signY, 90, 90, 6)
            .fillAndStroke(gray50, gray300);

        doc.image(
            qrDataUrl,
            padding + 18,
            signY + 18,
            {
                width: 54,
            },
        );

        doc.fontSize(8)
            .font('Helvetica')
            .fillColor(gray500)
            .text(
                'Código de verificación',
                padding,
                signY + 96,
                {
                    width: 90,
                    align: 'center',
                },
            );

        // Signature
        const sigX = W / 2 + 20;

        doc
            .fontSize(22)
            .font('Helvetica-Oblique')
            .fillColor(gray900)
            .text(
                prescription.author?.user
                    ?.name ?? 'Doctor',
                sigX,
                signY + 20,
                {
                    width:
                        W - padding - sigX,
                    align: 'center',
                },
            );

        doc
            .moveTo(
                sigX + 10,
                signY + 58,
            )
            .lineTo(
                W - padding - 10,
                signY + 58,
            )
            .strokeColor(gray300)
            .lineWidth(0.5)
            .stroke();

        doc
            .fontSize(11)
            .font('Helvetica-Bold')
            .fillColor(gray900)
            .text(
                prescription.author?.user
                    ?.name ?? 'Doctor',
                sigX,
                signY + 64,
                {
                    width:
                        W - padding - sigX,
                    align: 'center',
                },
            );

        doc
            .fontSize(9)
            .font('Helvetica')
            .fillColor(gray500)
            .text(
                'Cédula Profesional: MED-2026-001',
                sigX,
                signY + 78,
                {
                    width:
                        W - padding - sigX,
                    align: 'center',
                },
            );

        // ─────────────────────────────────────
        // FOOTER
        // ─────────────────────────────────────

        const footerY = 780;

        doc
            .rect(0, footerY, W, 62)
            .fill(violet);

        doc
            .fontSize(9)
            .font('Helvetica-Oblique')
            .fillColor(
                'rgba(255,255,255,0.7)',
            )
            .text(
                'Documento generado electrónicamente · No requiere firma física',
                0,
                footerY + 22,
                {
                    width: W,
                    align: 'center',
                },
            );

        doc.end();
    });
}