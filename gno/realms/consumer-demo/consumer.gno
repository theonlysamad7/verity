package consumerdemo

import "gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/verity"

var policyID string
var initialized bool

func Initialize(id string) {
    if initialized {
        panic("already initialized")
    }
    if id == "" {
        panic("policy ID required")
    }

    policyID = id
    initialized = true
}

// CheckApplicant asks Verity to evaluate an applicant's credential
// against this consumer application's selected policy.
func CheckApplicant(subject string, credentialID string, now int64) bool {
    if !initialized {
        panic("consumer not initialized")
    }

    return verity.EvaluateTrust(
        subject,
        credentialID,
        policyID,
        now,
    )
}

func Render() string {
    return "Verity Consumer Demo: independent trust-policy evaluation"
}
