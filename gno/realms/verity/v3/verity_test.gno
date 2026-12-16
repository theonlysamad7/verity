package verity

import (
    "gno.land/p/nt/testutils/v0"
    "testing"
)

func TestVerityLifecycle(cur realm, t *testing.T) {
    admin := address("g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn")
    issuer := testutils.TestAddress("verity-issuer")
    subject := testutils.TestAddress("verity-subject")
    peer := testutils.TestAddress("verity-peer")

    testing.SetRealm(testing.NewUserRealm(admin))
    Initialize(cross(cur))
    issuerA := testutils.TestAddress("migration-issuer-a")
    issuerB := testutils.TestAddress("migration-issuer-b")
    applicant := testutils.TestAddress("migration-applicant")

    legacyIssuers := []Issuer{
        {ID: "verity-demo-academy", Account: issuerA.String(), Active: true},
        {ID: "first-issue-test", Account: issuerB.String(), Active: true},
    }

    legacyApplications := []IssuerApplication{
        {ID: "legacy-approved", Applicant: issuerA.String(), Organization: "Verity Demo Academy", Description: "Original approved application", Status: "approved"},
        {ID: "legacy-approved-2", Applicant: issuerB.String(), Organization: "First Issue Test", Description: "Second approved application", Status: "approved"},
        {ID: "legacy-rejected", Applicant: applicant.String(), Organization: "Another Test", Description: "Original rejected application", Status: "rejected"},
    }

    ImportLegacyData(cross(cur), legacyIssuers, legacyApplications)

    if GetIssuer("verity-demo-academy").Account != issuerA.String() {
        t.Fatal("first legacy issuer was not imported")
    }
    if GetIssuer("first-issue-test").Account != issuerB.String() {
        t.Fatal("second legacy issuer was not imported")
    }
    if GetIssuerApplication("legacy-approved").Status != "approved" {
        t.Fatal("approved status was not preserved")
    }
    if GetIssuerApplication("legacy-rejected").Status != "rejected" {
        t.Fatal("rejected status was not preserved")
    }
    if len(GetIssuerApplicationsPublic()) != 3 {
        t.Fatal("expected all three applications")
    }

    CreatePolicy(cross(cur), "hiring", "Hiring Policy", 1, 1, true)
    CreatePolicy(cross(cur), "official-only", "Official Only", 1, 0, false)
    RegisterIssuer(cross(cur), "issuer-1", issuer.String())
    RegisterIssuer(cross(cur), "issuer-2", peer.String())

    testing.SetRealm(testing.NewUserRealm(issuer))
    SubmitCredential(
        cross(cur),
        "credential-1",
        subject.String(),
        "Completed project",
        "Built and delivered a project",
        "",
        "evidence-hash-1",
    )

    credentialRecord := GetCredential("credential-1")
    if credentialRecord.IssuerID != "issuer-1" {
        t.Fatal("credential must record its issuing organisation")
    }
    if credentialRecord.Subject != subject.String() {
        t.Fatal("credential must record its recipient")
    }

    if activeIssuerID(subject.String()) != "" {
        t.Fatal("unregistered subject must not have issuer authorization")
    }
    testing.SetRealm(testing.NewUserRealm(peer))
    SubmitOfficialAttestation(
        cross(cur), "official-1", "credential-1",
        "Work independently verified", 10, 0,
    )

    official := GetAttestation("official-1")
    if official.IssuerID != "issuer-2" {
        t.Fatal("official attestation must record the independent issuer ID")
    }

    SubmitPeerAttestation(
        cross(cur), "peer-1", "credential-1",
        "Contribution confirmed", 10, 0,
    )

    if !hasPeerAttested("credential-1", peer.String()) {
        t.Fatal("expected peer to be recorded as having attested")
    }

    if hasPeerAttested("credential-1", subject.String()) {
        t.Fatal("subject must not be recorded as a peer attester")
    }

    if !EvaluateTrust(cross(cur), subject.String(), "credential-1", "hiring", 20) {
        t.Fatal("expected credential to satisfy hiring policy")
    }

    if !EvaluateTrust(cross(cur), subject.String(), "credential-1", "official-only", 20) {
        t.Fatal("expected active issuer attestation to satisfy official-only policy")
    }

    RevokeAttestation(cross(cur), "peer-1")

    if EvaluateTrust(cross(cur), subject.String(), "credential-1", "hiring", 20) {
        t.Fatal("revoked peer attestation must not count")
    }

    testing.SetRealm(testing.NewUserRealm(admin))
    RevokeIssuer(cross(cur), "issuer-2")

    if activeIssuerID(peer.String()) != "" {
        t.Fatal("revoked independent issuer must lose issuance authorization")
    }

    if EvaluateTrust(cross(cur), subject.String(), "credential-1", "official-only", 20) {
        t.Fatal("revoked independent issuer's official attestation must not count")
    }

    official = GetAttestation("official-1")
    if official.Revoked {
        t.Fatal("issuer revocation must not alter the attestation's individual revocation status")
    }

    RevokeIssuer(cross(cur), "issuer-1")
    RegisterIssuer(cross(cur), "issuer-3", issuer.String())

    testing.SetRealm(testing.NewUserRealm(issuer))
    SubmitOfficialAttestation(
        cross(cur), "official-2", "credential-1",
        "Work verified after re-registration", 30, 0,
    )

    reissued := GetAttestation("official-2")
    if reissued.IssuerID != "issuer-3" {
        t.Fatal("new official attestation must reference the new issuer ID")
    }

    if !EvaluateTrust(cross(cur), subject.String(), "credential-1", "official-only", 40) {
        t.Fatal("new active issuer registration must satisfy official-only policy")
    }
}

func TestIssuerApplicationApproval(cur realm, t *testing.T) {
    admin := address("g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn")
    applicant := testutils.TestAddress("applicant-1")

    testing.SetRealm(testing.NewUserRealm(applicant))
    SubmitIssuerApplication(
        cross(cur),
        "application-1",
        "Example Organisation",
        "Verifies professional achievements",
    )

    application := GetIssuerApplication("application-1")
    if application.Applicant != applicant.String() {
        t.Fatal("application must record the submitting account")
    }
    if application.Status != "pending" {
        t.Fatal("new application must be pending")
    }

    testing.SetRealm(testing.NewUserRealm(admin))
    ApproveIssuerApplication(cross(cur), "application-1", "approved-issuer")

    application = GetIssuerApplication("application-1")
    if application.Status != "approved" {
        t.Fatal("approved application must have approved status")
    }

    issuer := issuers["approved-issuer"]
    if !issuer.Active || issuer.Account != applicant.String() {
        t.Fatal("approval must register the applicant as an active issuer")
    }
}

func TestIssuerApplicationRejection(cur realm, t *testing.T) {
    admin := address("g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn")
    applicant := testutils.TestAddress("applicant-2")

    testing.SetRealm(testing.NewUserRealm(applicant))
    SubmitIssuerApplication(
        cross(cur),
        "application-2",
        "Rejected Organisation",
        "Requests issuer authorisation",
    )

    testing.SetRealm(testing.NewUserRealm(admin))
    RejectIssuerApplication(cross(cur), "application-2")

    application := GetIssuerApplication("application-2")
    if application.Status != "rejected" {
        t.Fatal("rejected application must have rejected status")
    }

    if _, exists := issuers["rejected-issuer"]; exists {
        t.Fatal("rejected application must not register an issuer")
    }
}

func TestIssuerApplicationManagement(cur realm, t *testing.T) {
    admin := address("g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn")
    applicant := testutils.TestAddress("applicant-3")

    testing.SetRealm(testing.NewUserRealm(applicant))
    SubmitIssuerApplication(
        cross(cur),
        "application-3",
        "Withdrawable Organisation",
        "Requests issuer authorisation",
    )

    testing.SetRealm(testing.NewUserRealm(admin))
    applications := GetIssuerApplications(cross(cur))

    found := false
    for _, application := range applications {
        if application.ID == "application-3" {
            found = true
            break
        }
    }
    if !found {
        t.Fatal("admin listing must include submitted applications")
    }

    testing.SetRealm(testing.NewUserRealm(applicant))
    WithdrawIssuerApplication(cross(cur), "application-3")

    application := GetIssuerApplication("application-3")
    if application.Status != "withdrawn" {
        t.Fatal("withdrawn application must have withdrawn status")
    }
}
