package consumerdemo

import "gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/verity"

var policyID string
var initialized bool

func Initialize(cur realm, id string) {
	if initialized {
		panic("already initialized")
	}
	if id == "" {
		panic("policy ID required")
	}

	policyID = id
	initialized = true
}

// CheckApplicant evaluates an applicant through Verity's realm.
func CheckApplicant(cur realm, subject string, credentialID string, now int64) bool {
	if !initialized {
		panic("consumer not initialized")
	}

	return verity.EvaluateTrust(
		cross(cur),
		subject,
		credentialID,
		policyID,
		now,
	)
}

func Render() string {
	return "Verity Consumer Demo: independent trust-policy evaluation"
}
