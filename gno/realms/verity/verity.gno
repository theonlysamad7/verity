package verity

type Issuer struct {
    ID        string
    Account   string
    Active    bool
}

type Credential struct {
    ID          string
    Subject     string
    Title       string
    Description string
    EvidenceURI string
    EvidenceHash string
    CreatedAt   int64
}

type Attestation struct {
    ID           string
    CredentialID string
    Subject      string
    Attester     string
    AttesterType string
    Statement    string
    IssuedAt     int64
    ExpiresAt    int64
    Revoked      bool
}

type Policy struct {
    ID           string
    Name         string
    MinOfficial  int
    MinPeer      int
    AllowPeer    bool
}

var admin string
var initialized bool

var issuers = map[string]Issuer{}
var credentials = map[string]Credential{}
var attestations = map[string]Attestation{}
var policies = map[string]Policy{}

func Initialize(cur realm) {
    if initialized {
        panic("already initialized")
    }

    admin = cur.Previous().Address().String()
    initialized = true
}

func isAdmin(caller string) bool {
    return initialized && caller == admin
}

func RegisterIssuer(cur realm, id string, account string) {
    caller := cur.Previous().Address().String()

    if !isAdmin(caller) {
        panic("admin only")
    }
    if id == "" || account == "" {
        panic("issuer ID and account required")
    }
    if _, exists := issuers[id]; exists {
        panic("issuer already exists")
    }

    issuers[id] = Issuer{
        ID: id,
        Account: account,
        Active: true,
    }
}

func RevokeIssuer(cur realm, id string) {
    caller := cur.Previous().Address().String()

    if !isAdmin(caller) {
        panic("admin only")
    }

    issuer, exists := issuers[id]
    if !exists {
        panic("issuer not found")
    }

    issuer.Active = false
    issuers[id] = issuer
}

func SubmitCredential(
    cur realm,
    id string,
    title string,
    description string,
    evidenceURI string,
    evidenceHash string,
) {
    caller := cur.Previous().Address().String()

    if id == "" || title == "" {
        panic("credential ID and title required")
    }
    if _, exists := credentials[id]; exists {
        panic("credential already exists")
    }

    credentials[id] = Credential{
        ID: id,
        Subject: caller,
        Title: title,
        Description: description,
        EvidenceURI: evidenceURI,
        EvidenceHash: evidenceHash,
    }
}

func SubmitOfficialAttestation(
    cur realm,
    id string,
    credentialID string,
    statement string,
    issuedAt int64,
    expiresAt int64,
) {
    caller := cur.Previous().Address().String()

    credential, exists := credentials[credentialID]
    if !exists {
        panic("credential not found")
    }

    if caller == credential.Subject {
        panic("self-attestation prohibited")
    }

    if id == "" || statement == "" {
        panic("attestation ID and statement required")
    }
    if _, exists := attestations[id]; exists {
        panic("attestation already exists")
    }

    authorized := false

    for _, issuer := range issuers {
        if issuer.Account == caller && issuer.Active {
            authorized = true
            break
        }
    }

    if !authorized {
        panic("active issuer authorization required")
    }

    attestations[id] = Attestation{
        ID: id,
        CredentialID: credentialID,
        Subject: credential.Subject,
        Attester: caller,
        AttesterType: "official",
        Statement: statement,
        IssuedAt: issuedAt,
        ExpiresAt: expiresAt,
    }
}

func SubmitPeerAttestation(
    cur realm,
    id string,
    credentialID string,
    statement string,
    issuedAt int64,
    expiresAt int64,
) {
    caller := cur.Previous().Address().String()

    credential, exists := credentials[credentialID]
    if !exists {
        panic("credential not found")
    }

    if caller == credential.Subject {
        panic("self-attestation prohibited")
    }

    if id == "" || statement == "" {
        panic("attestation ID and statement required")
    }
    if _, exists := attestations[id]; exists {
        panic("attestation already exists")
    }

    attestations[id] = Attestation{
        ID: id,
        CredentialID: credentialID,
        Subject: credential.Subject,
        Attester: caller,
        AttesterType: "peer",
        Statement: statement,
        IssuedAt: issuedAt,
        ExpiresAt: expiresAt,
    }
}

func RevokeAttestation(cur realm, id string) {
    caller := cur.Previous().Address().String()

    attestation, exists := attestations[id]
    if !exists {
        panic("attestation not found")
    }

    if caller != attestation.Attester && !isAdmin(caller) {
        panic("attester or admin required")
    }

    attestation.Revoked = true
    attestations[id] = attestation
}

func CreatePolicy(
    cur realm,
    id string,
    name string,
    minOfficial int,
    minPeer int,
    allowPeer bool,
) {
    caller := cur.Previous().Address().String()

    if !isAdmin(caller) {
        panic("admin only")
    }
    if id == "" || name == "" {
        panic("policy ID and name required")
    }
    if minOfficial < 0 || minPeer < 0 {
        panic("invalid minimum counts")
    }
    if minPeer > 0 && !allowPeer {
        panic("peer attestations disabled")
    }
    if _, exists := policies[id]; exists {
        panic("policy already exists")
    }

    policies[id] = Policy{
        ID: id,
        Name: name,
        MinOfficial: minOfficial,
        MinPeer: minPeer,
        AllowPeer: allowPeer,
    }
}

func EvaluateTrust(
    subject string,
    credentialID string,
    policyID string,
    now int64,
) bool {
    policy, exists := policies[policyID]
    if !exists {
        return false
    }

    credential, exists := credentials[credentialID]
    if !exists || credential.Subject != subject {
        return false
    }

    officialCount := 0
    peerCount := 0

    for _, attestation := range attestations {
        if attestation.CredentialID != credentialID {
            continue
        }
        if attestation.Subject != subject || attestation.Revoked {
            continue
        }
        if attestation.ExpiresAt > 0 && now >= attestation.ExpiresAt {
            continue
        }

        if attestation.AttesterType == "official" {
            officialCount++
        } else if attestation.AttesterType == "peer" && policy.AllowPeer {
            peerCount++
        }
    }

    return officialCount >= policy.MinOfficial &&
        peerCount >= policy.MinPeer
}

func GetCredential(id string) Credential {
    credential, exists := credentials[id]
    if !exists {
        panic("credential not found")
    }
    return credential
}

func GetAttestation(id string) Attestation {
    attestation, exists := attestations[id]
    if !exists {
        panic("attestation not found")
    }
    return attestation
}

func GetPolicy(id string) Policy {
    policy, exists := policies[id]
    if !exists {
        panic("policy not found")
    }
    return policy
}
