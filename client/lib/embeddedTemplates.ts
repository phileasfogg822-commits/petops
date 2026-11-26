// Embedded HTML templates for client report printing
export const headerTemplate = `
<body>

<!-- FIXED PRINT HEADER -->
<div class="print-header">
	<div class="header-left">
		<div class="logo"><!-- CLINIC_LOGO --></div>
		<div>
			<strong>Clinic Name</strong><br>
			<span>Client Medical Report</span>
		</div>
	</div>

	<div class="header-right">
		<div><strong>Ref:</strong> PET-000123</div>
		<div><strong>Date:</strong> 28 Jan 2026</div>
	</div>
</div>

<!-- FIXED PRINT FOOTER -->
<div class="print-footer">
	<span>📞 +92-XXX-XXXXXXX | ✉️ clinic@email.com</span>
	<span>Islamabad, Pakistan</span>
</div>

<div class="page">
	<!-- ALL CONTENT GOES HERE -->
</div>

</body>
`;

export const contentTemplate = `
@page{
	size: A4;
	margin: 0;
}

@media print{
	body{
		margin:0;
		background:#fff;
	}

	/* HEADER */
	.print-header{
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 26mm;
		padding: 8mm 14mm 5mm;
		border-bottom: 1px solid #e5e7eb;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		background: #fff;
		font-size: 12px;
		z-index: 1000;
	}

	/* FOOTER */
	.print-footer{
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		height: 18mm;
		padding: 5mm 14mm 8mm;
		border-top: 1px solid #e5e7eb;
		display: flex;
		justify-content: space-between;
		align-items: center;
		background: #fff;
		font-size: 11px;
		color: #64748b;
		z-index: 1000;
	}

	/* CONTENT AREA */
	.page{
		margin: 0;
		padding:
			30mm   /* top – header space */
			14mm
			22mm   /* bottom – footer space */
			14mm;
		box-shadow: none;
		border: none;
	}

	/* PAGE BREAK SAFETY */
	.section{
		break-inside: avoid;
		page-break-inside: avoid;
	}
}
`;

export const print3Template = `
<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8" />
	<title>Client Medical Report</title>
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<style>
		:root{ --ink:#0f172a; --muted:#64748b; --line:#e5e7eb; --soft:#f8fafc }
		*{box-sizing:border-box}
		body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,Arial,sans-serif;color:var(--ink);background:#fff}

		@page{ size: A4; margin: 14mm }

		/* Main page container: fixed to A4 width, min-height A4, unlimited max-height */
		.page{
			width:210mm;
			max-width:210mm;
			min-height:297mm;
			height:auto;
			max-height:none;
			margin:0 auto;
			padding:14mm;
			display:flex;
			flex-direction:column;
			background:#fff;
			box-sizing:border-box;
		}

		/* Ensure the seven child blocks behave as sections */
		.header, .profile, .section, .footer{break-inside:avoid; page-break-inside:avoid}

		.header{display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:10px;margin-bottom:12px}
		.brand{display:flex;gap:10px;align-items:center}
		.logo{width:44px;height:44px;border:1px solid var(--line);border-radius:6px;display:flex;align-items:center;justify-content:center;background:var(--soft);overflow:hidden}
		.logo img{width:100%;height:100%;object-fit:cover}
		.meta{font-size:12px;color:var(--muted);text-align:right}

		.profile{margin:6px 0 14px;padding:10px;border:1px solid var(--line);background:var(--soft);font-size:12px}
		.profile-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 14px}

		/* Responsive 2-column grid for sections */
		.sections-grid{
			display:grid;
			grid-template-columns:repeat(auto-fit, minmax(350px, 1fr));
			gap:12px;
			margin-bottom:12px;
		}

		.section{
			border:1px solid var(--line);
			border-radius:6px;
			overflow:hidden;
			box-shadow:0 2px 4px rgba(0,0,0,0.06);
			height:fit-content;
			background:#fff;
		}
		.section-header{background:var(--soft);padding:8px 12px;font-weight:700;text-transform:uppercase;font-size:12px;border-bottom:1px solid var(--line)}
		.section-body{padding:12px;font-size:12px;line-height:1.5}
		
		/* Image positioning on right side */
		.section-body img{
			max-width:45%;
			float:right;
			margin-left:16px;
			margin-bottom:8px;
			border-radius:4px;
			border:1px solid var(--line);
			box-shadow:0 1px 3px rgba(0,0,0,0.1);
		}

		.footer{margin-top:auto;padding-top:8px;border-top:1px solid var(--line);font-size:11px;color:var(--muted);display:flex;justify-content:space-between}

		/* Responsive: single column on narrow screens */
		@media (max-width: 768px){
			.sections-grid{grid-template-columns:1fr}
			.section-body img{max-width:100%;float:none;margin:8px 0;display:block}
		}

		@media print{ 
			body{margin:0;padding:0} 
			.page{margin:0;padding:14mm;box-shadow:none}
			.sections-grid{gap:8px}
			.section{box-shadow:none}
		}
	</style>
</head>
<body>

	<div class="page">

		<!-- HEADER -->
		<div class="header">
			<div class="brand">
				<div class="logo"><img src="<!-- CLINIC_LOGO_SRC -->" alt="clinic-logo" onerror="this.style.display='none'"/></div>
				<div>
					  <div style="font-weight:700"><!-- CLINIC_NAME --></div>
					  <div style="font-size:12px;color:var(--muted)">Client Medical Report</div>
				</div>
			</div>
			<div class="meta">
				<div><strong>Ref:</strong> PET-000123</div>
				<div><strong>Date:</strong> 28 Jan 2026</div>
			</div>
		</div>

		<!-- PROFILE -->
		<div class="profile">
			<div class="profile-grid">
				<!-- PROFILE_CONTENT -->
			</div>
		</div>

		<!-- SECTIONS GRID: Responsive 2-column layout -->
		<div class="sections-grid">

			<!-- SECTION: DIAGNOSIS -->
			<div class="section">
				<div class="section-header">Diagnosis</div>
				<div class="section-body">
					<!-- diagnosis content inserted here -->
				</div>
			</div>

			<!-- SECTION: PRESCRIPTION -->
			<div class="section">
				<div class="section-header">Prescription</div>
				<div class="section-body">
					<!-- prescription content inserted here -->
				</div>
			</div>

			<!-- SECTION: PROCEDURE -->
			<div class="section">
				<div class="section-header">Procedure</div>
				<div class="section-body">
					<!-- procedure content inserted here -->
				</div>
			</div>

			<!-- SECTION: VACCINATION -->
			<div class="section">
				<div class="section-header">Vaccination</div>
				<div class="section-body">
					<!-- vaccination + deworming names inserted here -->
				</div>
			</div>

		</div>

		<!-- FOOTER -->
		<div class="footer">
			<div><!-- CLINIC_CONTACT --></div>
			<div>Islamabad, Pakistan</div>
		</div>

	</div>

</body>
</html>
`;

export default { headerTemplate, contentTemplate, print3Template };
