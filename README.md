# Verity

### Trust, backed by evidence.

**Verity** is an on-chain credential verification and trust infrastructure built with Gno. It enables organisations to issue verifiable credentials, authorised issuers and peers to provide supporting attestations, and independent parties to evaluate the credibility of credentials against configurable trust policies.

Verity brings credential management, attestations and trust evaluation into one application, with its core verification logic implemented on-chain.

<p align="center">
  <a href="https://verity-ltd.vercel.app/">
    <strong>Live Application</strong>
  </a>
  ·
  <a href="https://github.com/theonlysamad7/verity">
    <strong>Source Code</strong>
  </a>
</p>

---

## The Problem

Credentials are commonly issued and verified through fragmented systems. Organisations may issue certificates, but third parties often have limited ways to independently establish their authenticity, assess supporting evidence or understand whether an issuing authority remains trusted.

Traditional verification processes can also depend on manual confirmation and centralised records.

## The Solution

Verity introduces an on-chain approach to credential trust.

It records credential information, issuer authorisations, attestations and trust policies through Gno realms. Rather than treating a credential as automatically trustworthy, Verity allows its credibility to be evaluated against explicit requirements.

This creates a foundation for transparent, independently verifiable and policy-driven trust.

## Features

### Credential Management
- Register and manage authorised credential issuers.
- Submit credential records on-chain.
- Associate credentials with subjects and issuing organisations.
- Store evidence references and evidence hashes. Evidence hashes can help detect changes to referenced evidence, but do not independently establish the authenticity of its source.

### Issuer Management
- Register and revoke issuer authorisations.
- Support an issuer application and approval workflow.
- Associate issuer records with blockchain accounts.
- Enforce active issuer authorisation when credentials are submitted.

### Attestations
- Record official issuer attestations.
- Support peer attestations at the Gno realm level.
- Associate attestations with credential records.
- Enforce restrictions such as preventing self-attestation.
- Support attestation revocation and expiry information.

### Trust Policies
- Create configurable trust policies.
- Define requirements for official and peer attestations.
- Evaluate credentials against policy requirements.
- Return an on-chain trust evaluation result.

### Wallet Integration
- Connect using the Adena wallet.
- Interact with the Gno Onyx network.
- Submit authorised transactions using the connected account.
---
## User Roles

Verity is designed for multiple participants in the credential lifecycle. Each participant has a distinct responsibility within the platform.

### 1. Issuer

An issuer is an organization or institution authorized to create and issue credentials on Verity.

- Applies to become a registered issuer through the Issuer Centre.
- Provides its organization details and application description.
- Must receive administrator approval before issuing credentials.
- Issues credentials to individuals or other eligible subjects.
- Can include supporting evidence and a cryptographic evidence hash when issuing a credential.

Only active, approved issuers are authorized to issue credentials.

### 2. Credential Subject (Holder)

The subject is the individual or entity to whom a credential is issued. The subject is the beneficiary whose qualifications, achievements, or other claims are represented by the credential.

- Receives credentials issued by authorized institutions.
- Can present credentials to employers, institutions, or other relying parties.
- Benefits from credentials whose issuer and on-chain records can be independently checked.

### 3. Verifier

A verifier is an individual, organization, or institution that checks the authenticity and validity of a credential.

- Examines credential information and its issuing organization.
- Checks relevant on-chain records.
- Uses available trust information and policies to support verification decisions.
- May be an employer, university, professional body, or another organization that needs to establish whether a credential can be trusted.

A verifier does not automatically become an issuer. Issuing credentials requires separate authorization.

### 4. Employer / Relying Party

An employer is an important example of a verifier. Employers and other relying parties use credentials to make informed decisions about applicants, employees, or other individuals.

For example, an employer can use Verity to assess an academic qualification presented by a job applicant, check its issuing institution, and evaluate the available trust information.

Employers are not required to issue credentials themselves. They can participate as relying parties that evaluate credentials issued by authorized institutions.

### 5. Platform Administrator

The administrator is responsible for managing issuer authorization within Verity.

- Reviews issuer applications.
- Approves or rejects applications.
- Registers authorized issuers where applicable.
- Revokes issuer authorization when necessary.
- Oversees issuer access to credential issuance functionality.

Administrative actions are protected by on-chain authorization rules.

---

## Platform Pages

Verity provides dedicated pages for managing credentials, issuer authorization, attestations, and trust policies.

### Dashboard

The Dashboard provides an overview of the Verity platform and its available functionality. It serves as the main entry point for navigating the application.

### Issuer Centre

The Issuer Centre provides the issuer application and management workflow.

Organizations can apply to become issuers, while the administrator can review applications and approve or reject them. The page also presents registered issuer information and authorization status.

### Issue Credential

The Issue Credential page allows an approved and active issuer to create a credential for a subject.

Credential information includes the subject, title, description, supporting evidence reference, and evidence hash. Credential issuance is restricted to authorized issuers.

### Credentials

The Credentials page provides access to credential records available through the platform. It helps users explore and inspect credential information.

### Issued Credentials

The Issued Credentials page provides access to credentials issued through the platform, allowing the issuing side to review its credential records.

### Attestations

The Attestations page provides access to the platform's attestation functionality and related records. Attestations provide an additional layer of trust information that can complement credential records.

### Create Attestation

The Create Attestation page provides the interface for creating attestations through the platform's supported attestation workflow.

### Trust Policies

The Trust Policies page provides access to trust-policy functionality. Trust policies establish rules that can be used to evaluate credential and attestation information when making trust decisions.

---

## Screenshots

The following screenshots demonstrate the Verity application and its major workflows.

Place the screenshots in the `docs/screenshots/` directory of the repository, using the filenames below.

### Dashboard

![Verity Dashboard](docs/screenshots/dashboard.png.png)

### Issuer Centre

![Verity Issuer Centre](docs/screenshots/issuer-centre.png.png)

### Credential Issuance

![Verity Credential Issuance](docs/screenshots/issue-credential.png.png)

### Credentials

![Verity Credentials](docs/screenshots/credentials.png.png)

### Issued Credentials

![Verity Issued Credentials](docs/screenshots/issued-credentials.png.png)

### Attestations

![Verity Attestations](docs/screenshots/attestations.png.png)

### Create Attestation

![Verity Create Attestation](docs/screenshots/create-attestation.png.png)

### Trust Policies

![Verity Trust Policies](docs/screenshots/-trust-policies.png.png)

> Screenshots are provided to illustrate the application's interface and functionality. On-chain actions and available records may differ between Mainnet and Onyx Testnet.
---

## Architecture

Verity uses a Gno-based on-chain backend and a Next.js frontend.

```text
                 VERITY APPLICATION
                https://verity-ltd.vercel.app
                          |
                          v
                Next.js / React Frontend
                          |
                Adena Wallet Integration
                          |
                          v
                   Gno Onyx Network
                          |
                          v
               Verity Gno Realm (v3)
                          |
          +---------------+---------------+
          |               |               |
          v               v               v
     Credentials     Attestations    Trust Policies
      Package          Package          Package
          |               |               |
          +---------------+---------------+
                          |
                          v
               On-chain Trust Evaluation
```

### On-chain Implementation

The Gno implementation is organised into reusable packages and application realms.

**Packages**

| Package | Responsibility |
|---|---|
| `credential` | Credential data structures and validation |
| `credential/v2` | Versioned credential model used by the current v3 realm |
| `attestation` | Attestation data structures |
| `trustpolicy` | Trust policy structures and requirements |

**Realms**

| Realm | Purpose |
|---|---|
| `verity` | Earlier Verity implementation |
| `verity/v2` | Second realm implementation |
| `verity/v3` | Current application realm |
| `consumer-demo` | Consumer integration demonstration |

The current deployed Verity realm is:

```text
gno.land/r/g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn/verity/v3
```

Network: **Gno Onyx (`onyx-1`)**

### How Verity Works

Verity follows an evidence-based workflow that connects credential issuers, credential holders and applications that need to verify claims.

#### 1. Issuer Registration

An organisation that wants to issue credentials must first become an authorised issuer.

- An organisation connects its Adena wallet.
- It submits an issuer application.
- The Verity administrator reviews and approves or rejects the application.
- Approved issuers can use their authorised wallet to issue credentials.

This creates an accountable relationship between an organisation and the credentials it issues.

#### 2. Credential Issuance

Once authorised, an issuer can submit a credential for a subject.

A credential can contain:
- A unique credential identifier.
- The issuer's identifier.
- The subject's wallet address.
- A credential title and description.
- A supporting evidence URI.
- An evidence hash.

The credential record is stored through Verity's Gno realm. The evidence hash provides a way to check whether the referenced evidence has changed.

#### 3. Attestation

Credentials can receive additional trust signals through attestations.

- **Official attestations** are submitted by authorised issuers.
- **Peer attestations** provide an additional form of community or peer validation at the realm level.
- Attestations can have expiration periods and can be revoked.

Attestations are recorded separately from credentials, allowing trust decisions to consider more than the original issuer's claim.

#### 4. Policy-Based Verification

A consuming application or verifier can evaluate a credential against a trust policy.

The policy determines which requirements matter, including official attestations, peer attestations and expiration rules.

Verity evaluates the on-chain records against those requirements and returns a trust result.

#### 5. Application Integration

A Web3 application can use the result when making its own decisions.

For example, an application may require a particular credential and a minimum number of valid official attestations before allowing a user to access a feature.

Verity provides the verification infrastructure; the consuming application remains responsible for its own access-control decisions.

### A Practical Web3 Scenario

Consider a developer applying to join a blockchain ecosystem's developer programme.

**Without Verity:** The programme may need to manually review certificates, contact issuing organisations and independently determine whether submitted claims are trustworthy.

**With Verity:**

1. A recognised blockchain training organisation registers as an issuer on Verity.
2. The organisation issues a developer credential after completing its own assessment.
3. The credential and its evidence reference are recorded on Gno.
4. An authorised organisation or eligible peer provides an attestation.
5. The developer applies to a Web3 ecosystem programme and presents the credential.
6. The programme evaluates the credential against its chosen Verity trust policy.
7. The programme uses the resulting trust decision as one input into its admission process.

The same model could be used by developer platforms, DAOs, DeFi protocols, grant programmes and other applications that need to verify claims about users or organisations.

**The important distinction:** Verity does not decide who deserves access to every application. It provides verifiable credential and trust information that applications can use to make their own decisions.

---

### Trust Evaluation

Trust evaluation is policy-driven rather than based solely on the existence of a credential.

A policy can define requirements such as:
- Minimum official attestations.
- Minimum peer attestations.
- Whether peer attestations contribute to trust.
- Whether attestations must remain unexpired.

The Verity realm evaluates the available credential and attestation records against the selected policy and returns the result.

---

## Technology Stack

### Blockchain
- Gno
- Gno Onyx network
- Gno packages and realms

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Wallet
- Adena wallet

### Hosting
- Vercel
- GitHub

---

## Repository Structure

```text
verity/
├── docs/
├── gno/
│   ├── packages/
│   │   ├── credential/
│   │   │   └── v2/
│   │   ├── attestation/
│   │   └── trustpolicy/
│   └── realms/
│       ├── consumer-demo/
│       └── verity/
│           ├── v2/
│           └── v3/
├── web/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── components/
│       └── lib/
├── gnowork.toml
└── README.md
```

---

## Getting Started

### Requirements

- Node.js and npm
- Git
- Adena wallet browser extension for wallet interactions
- Gno CLI (version compatible with the Gno 0.9 modules) for working with the on-chain code

### Clone the Repository

```bash
git clone https://github.com/theonlysamad7/verity.git
cd verity
```

### Run the Frontend

```bash
cd web
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

### Build for Production

From the `web` directory:

```bash
npm run build
npm run lint
```

---

## Testing

The Gno packages and realms include test files covering their core behaviour.

Test files are located alongside their implementations:

```text
gno/packages/credential/credential_test.gno
gno/packages/credential/v2/credential_test.gno
gno/packages/attestation/attestation_test.gno
gno/packages/trustpolicy/policy_test.gno
gno/realms/verity/verity_test.gno
gno/realms/verity/v2/verity_test.gno
gno/realms/verity/v3/verity_test.gno
gno/realms/consumer-demo/consumer_test.gno
```

Use a compatible Gno CLI to run the tests for the individual modules and realms.

---

## Deployment

### Frontend

The frontend is deployed through Vercel.

Production application:

https://verity-ltd.vercel.app/

The Vercel project is connected to the GitHub repository. Updates pushed to the production branch can trigger automatic deployments.

### On-chain Backend

The Verity v3 realm is deployed on Gno Onyx.

Network:

```text
onyx-1
```

Realm:

```text
gno.land/r/g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn/verity/v3
```

The frontend interacts with the deployed realm through the Gno network and Adena wallet integration.

---

## Roadmap

Verity is being developed toward a reusable credential verification and trust infrastructure for Web3 applications.

### Completed

- Core Gno credential, attestation and trust policy packages.
- Deployed Verity realm on Gno Onyx.
- Issuer registration, revocation and application management.
- Credential submission and on-chain record management.
- Official and peer attestation support at the realm level.
- Attestation revocation and expiration handling.
- Policy-based trust evaluation.
- Next.js application interface and Adena wallet integration.

### Next Steps

- Connect external consumer applications to the deployed verification realm.
- Expand independent credential verification and presentation workflows.
- Improve evidence inspection and verification experiences.
- Build issuer discovery and reputation mechanisms.
- Expand trust policy configuration and evaluation capabilities.
- Improve interoperability with other Gno and Web3 applications.
- Strengthen documentation, testing and developer integration resources.

The roadmap is iterative. Features will be prioritised based on ecosystem feedback, technical requirements and integration opportunities.

---

## Integration Scope

Verity provides the on-chain credential and trust infrastructure. It does not automatically grant access to external applications or replace their own authorization systems.

A consuming application is responsible for:
- Connecting to the Verity realm.
- Selecting an appropriate trust policy.
- Requesting and interpreting verification results.
- Applying its own access-control and eligibility rules.

The current repository includes a working frontend integration and a consumer demonstration realm. A reusable external SDK and broader third-party integrations remain future development work.

---

## Project Status

Verity has a deployed frontend and an on-chain Gno implementation on Gno Onyx.

The current application supports issuer management, credential management, attestations and policy-based trust evaluation.

Some integrations and roadmap features remain under development. Verity does not currently ship a standalone public SDK, and external consumer applications must integrate with the deployed realm using compatible Gno queries and transactions.

---

## Contributing

Contributions, feedback and ideas are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the affected components.
5. Submit a pull request.

---

## License

No open-source license has been specified yet. All rights remain with the repository owner unless a license is added.

---

**Verity — Trust, backed by evidence.**
