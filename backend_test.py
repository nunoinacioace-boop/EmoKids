#!/usr/bin/env python3
"""
Comprehensive Backend Testing for Family Emotions API
Tests all endpoints systematically as requested in the review.
"""

import requests
import json
import sys
from datetime import datetime

# Get backend URL from environment
BACKEND_URL = "https://parent-helper-22.preview.emergentagent.com/api"

class FamilyEmotionsAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        self.test_results = []
        self.created_child_id = None
        
    def log_test(self, test_name, success, details="", response_data=None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        if response_data:
            result["response_data"] = response_data
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"   Details: {details}")
        if not success and response_data:
            print(f"   Response: {response_data}")
        print()

    def test_health_check(self):
        """Test GET /api/ - Health check endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/")
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "Family Emotions API" in data["message"]:
                    self.log_test("Health Check", True, f"API responding correctly: {data}")
                    return True
                else:
                    self.log_test("Health Check", False, "Unexpected response format", data)
                    return False
            else:
                self.log_test("Health Check", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Health Check", False, f"Connection error: {str(e)}")
            return False

    def test_create_child_profile(self):
        """Test POST /api/children - Create child profile"""
        try:
            child_data = {
                "name": "Maria",
                "age": 5
            }
            
            response = self.session.post(
                f"{self.base_url}/children",
                json=child_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                # Handle both 'id' and '_id' fields
                child_id = data.get("id") or data.get("_id")
                if child_id and data["name"] == "Maria" and data["age"] == 5:
                    self.created_child_id = child_id
                    self.log_test("Create Child Profile", True, f"Child created successfully with ID: {self.created_child_id}")
                    return True
                else:
                    self.log_test("Create Child Profile", False, "Invalid response format", data)
                    return False
            else:
                self.log_test("Create Child Profile", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Create Child Profile", False, f"Error: {str(e)}")
            return False

    def test_get_children(self):
        """Test GET /api/children - List all children"""
        try:
            response = self.session.get(f"{self.base_url}/children")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Check if our created child is in the list
                    maria_found = any(child.get("name") == "Maria" and child.get("age") == 5 for child in data)
                    if maria_found:
                        self.log_test("Get Children List", True, f"Found {len(data)} children, including Maria")
                        return True
                    else:
                        self.log_test("Get Children List", False, "Created child 'Maria' not found in list", data)
                        return False
                else:
                    self.log_test("Get Children List", False, "Response is not a list", data)
                    return False
            else:
                self.log_test("Get Children List", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Get Children List", False, f"Error: {str(e)}")
            return False

    def test_get_child_by_id(self):
        """Test GET /api/children/{id} - Get specific child"""
        if not self.created_child_id:
            self.log_test("Get Child by ID", False, "No child ID available from previous test")
            return False
            
        try:
            response = self.session.get(f"{self.base_url}/children/{self.created_child_id}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("name") == "Maria" and data.get("age") == 5:
                    self.log_test("Get Child by ID", True, f"Successfully retrieved child: {data['name']}, age {data['age']}")
                    return True
                else:
                    self.log_test("Get Child by ID", False, "Child data doesn't match expected values", data)
                    return False
            else:
                self.log_test("Get Child by ID", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Get Child by ID", False, f"Error: {str(e)}")
            return False

    def test_update_child(self):
        """Test PUT /api/children/{id} - Update child profile"""
        if not self.created_child_id:
            self.log_test("Update Child Profile", False, "No child ID available from previous test")
            return False
            
        try:
            update_data = {
                "name": "Maria Silva",
                "age": 6
            }
            
            response = self.session.put(
                f"{self.base_url}/children/{self.created_child_id}",
                json=update_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("name") == "Maria Silva" and data.get("age") == 6:
                    self.log_test("Update Child Profile", True, f"Successfully updated child: {data['name']}, age {data['age']}")
                    return True
                else:
                    self.log_test("Update Child Profile", False, "Updated data doesn't match expected values", data)
                    return False
            else:
                self.log_test("Update Child Profile", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Update Child Profile", False, f"Error: {str(e)}")
            return False

    def test_get_attitudes(self):
        """Test GET /api/attitudes - List all emotional attitudes"""
        try:
            response = self.session.get(f"{self.base_url}/attitudes")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    # Check for expected attitudes
                    expected_attitudes = ["birra", "silencio", "agressividade", "choro", "euforia", "ansiedade"]
                    found_attitudes = [att.get("id") for att in data]
                    
                    all_found = all(att_id in found_attitudes for att_id in expected_attitudes)
                    if all_found:
                        self.log_test("Get Attitudes", True, f"Found all {len(expected_attitudes)} expected attitudes")
                        return True
                    else:
                        missing = [att for att in expected_attitudes if att not in found_attitudes]
                        self.log_test("Get Attitudes", False, f"Missing attitudes: {missing}", data)
                        return False
                else:
                    self.log_test("Get Attitudes", False, "No attitudes returned or invalid format", data)
                    return False
            else:
                self.log_test("Get Attitudes", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Get Attitudes", False, f"Error: {str(e)}")
            return False

    def test_get_attitude_by_id(self):
        """Test GET /api/attitudes/{id} - Get specific attitude"""
        try:
            response = self.session.get(f"{self.base_url}/attitudes/birra")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("id") == "birra" and data.get("name") == "Birra":
                    self.log_test("Get Attitude by ID", True, f"Successfully retrieved attitude: {data['name']}")
                    return True
                else:
                    self.log_test("Get Attitude by ID", False, "Attitude data doesn't match expected values", data)
                    return False
            else:
                self.log_test("Get Attitude by ID", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Get Attitude by ID", False, f"Error: {str(e)}")
            return False

    def test_get_suggestions(self):
        """Test GET /api/suggestions - List suggestions with filters"""
        try:
            # Test without filters
            response = self.session.get(f"{self.base_url}/suggestions")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    self.log_test("Get Suggestions (no filter)", True, f"Found {len(data)} suggestions")
                    
                    # Test with attitude filter
                    response_filtered = self.session.get(f"{self.base_url}/suggestions?attitude_id=birra")
                    if response_filtered.status_code == 200:
                        filtered_data = response_filtered.json()
                        birra_suggestions = [s for s in filtered_data if s.get("attitude_id") == "birra"]
                        if len(birra_suggestions) > 0:
                            self.log_test("Get Suggestions (with filter)", True, f"Found {len(birra_suggestions)} suggestions for 'birra'")
                            return True
                        else:
                            self.log_test("Get Suggestions (with filter)", False, "No suggestions found for 'birra'", filtered_data)
                            return False
                    else:
                        self.log_test("Get Suggestions (with filter)", False, f"HTTP {response_filtered.status_code}", response_filtered.text)
                        return False
                else:
                    self.log_test("Get Suggestions (no filter)", False, "No suggestions returned or invalid format", data)
                    return False
            else:
                self.log_test("Get Suggestions (no filter)", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Get Suggestions", False, f"Error: {str(e)}")
            return False

    def test_get_suggestions_for_child(self):
        """Test GET /api/suggestions/{child_id}/{attitude_id} - Personalized suggestions"""
        if not self.created_child_id:
            self.log_test("Get Suggestions for Child", False, "No child ID available from previous test")
            return False
            
        try:
            response = self.session.get(f"{self.base_url}/suggestions/{self.created_child_id}/birra")
            
            if response.status_code == 200:
                data = response.json()
                # Child is age 6 (updated), so should get 4-6 age group suggestions
                if data.get("attitude_id") == "birra" and data.get("age_group") == "4-6":
                    self.log_test("Get Suggestions for Child", True, f"Got personalized suggestion for age group {data['age_group']}")
                    return True
                else:
                    self.log_test("Get Suggestions for Child", False, f"Unexpected suggestion data or age group", data)
                    return False
            else:
                self.log_test("Get Suggestions for Child", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Get Suggestions for Child", False, f"Error: {str(e)}")
            return False

    def test_create_situation_record(self):
        """Test POST /api/situations - Record emotional situation"""
        if not self.created_child_id:
            self.log_test("Create Situation Record", False, "No child ID available from previous test")
            return False
            
        try:
            situation_data = {
                "child_id": self.created_child_id,
                "attitude_id": "birra",
                "suggestion_used_id": "birra_4_6",
                "effectiveness_rating": 4,
                "notes": "Técnica funcionou bem, criança acalmou-se em 10 minutos"
            }
            
            response = self.session.post(
                f"{self.base_url}/situations",
                json=situation_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if (data.get("child_id") == self.created_child_id and 
                    data.get("attitude_id") == "birra" and
                    data.get("effectiveness_rating") == 4):
                    self.log_test("Create Situation Record", True, f"Successfully recorded situation with rating {data['effectiveness_rating']}")
                    return True
                else:
                    self.log_test("Create Situation Record", False, "Situation data doesn't match expected values", data)
                    return False
            else:
                self.log_test("Create Situation Record", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Create Situation Record", False, f"Error: {str(e)}")
            return False

    def test_get_situations(self):
        """Test GET /api/situations - List situation records"""
        try:
            # Test without filter
            response = self.session.get(f"{self.base_url}/situations")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Test with child filter if we have a child ID
                    if self.created_child_id:
                        response_filtered = self.session.get(f"{self.base_url}/situations?child_id={self.created_child_id}")
                        if response_filtered.status_code == 200:
                            filtered_data = response_filtered.json()
                            child_situations = [s for s in filtered_data if s.get("child_id") == self.created_child_id]
                            if len(child_situations) > 0:
                                self.log_test("Get Situations", True, f"Found {len(child_situations)} situations for our test child")
                                return True
                            else:
                                self.log_test("Get Situations", False, "No situations found for our test child", filtered_data)
                                return False
                        else:
                            self.log_test("Get Situations", False, f"HTTP {response_filtered.status_code} on filtered request", response_filtered.text)
                            return False
                    else:
                        self.log_test("Get Situations", True, f"Found {len(data)} total situations")
                        return True
                else:
                    self.log_test("Get Situations", False, "Response is not a list", data)
                    return False
            else:
                self.log_test("Get Situations", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Get Situations", False, f"Error: {str(e)}")
            return False

    def test_get_child_analytics(self):
        """Test GET /api/analytics/child/{id} - Get analytics for child"""
        if not self.created_child_id:
            self.log_test("Get Child Analytics", False, "No child ID available from previous test")
            return False
            
        try:
            response = self.session.get(f"{self.base_url}/analytics/child/{self.created_child_id}")
            
            if response.status_code == 200:
                data = response.json()
                expected_keys = ["total_situations", "most_common_attitudes", "most_effective_suggestions", "recent_patterns"]
                
                if all(key in data for key in expected_keys):
                    if data["total_situations"] > 0:
                        self.log_test("Get Child Analytics", True, f"Analytics generated: {data['total_situations']} situations analyzed")
                        return True
                    else:
                        self.log_test("Get Child Analytics", True, "Analytics endpoint working (no situations recorded yet)")
                        return True
                else:
                    missing_keys = [key for key in expected_keys if key not in data]
                    self.log_test("Get Child Analytics", False, f"Missing keys in response: {missing_keys}", data)
                    return False
            else:
                self.log_test("Get Child Analytics", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Get Child Analytics", False, f"Error: {str(e)}")
            return False

    def test_delete_child(self):
        """Test DELETE /api/children/{id} - Delete child profile (cleanup)"""
        if not self.created_child_id:
            self.log_test("Delete Child Profile", False, "No child ID available from previous test")
            return False
            
        try:
            response = self.session.delete(f"{self.base_url}/children/{self.created_child_id}")
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "deleted" in data["message"].lower():
                    self.log_test("Delete Child Profile", True, "Child profile deleted successfully")
                    return True
                else:
                    self.log_test("Delete Child Profile", False, "Unexpected response format", data)
                    return False
            else:
                self.log_test("Delete Child Profile", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Delete Child Profile", False, f"Error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("=" * 60)
        print("FAMILY EMOTIONS API - COMPREHENSIVE BACKEND TESTING")
        print("=" * 60)
        print(f"Testing against: {self.base_url}")
        print()
        
        # Test sequence as requested in review
        tests = [
            self.test_health_check,
            self.test_create_child_profile,
            self.test_get_children,
            self.test_get_child_by_id,
            self.test_update_child,
            self.test_get_attitudes,
            self.test_get_attitude_by_id,
            self.test_get_suggestions,
            self.test_get_suggestions_for_child,
            self.test_create_situation_record,
            self.test_get_situations,
            self.test_get_child_analytics,
            self.test_delete_child  # Cleanup
        ]
        
        passed = 0
        failed = 0
        
        for test in tests:
            if test():
                passed += 1
            else:
                failed += 1
        
        print("=" * 60)
        print("TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {passed + failed}")
        print(f"Passed: {passed}")
        print(f"Failed: {failed}")
        print(f"Success Rate: {(passed/(passed+failed)*100):.1f}%")
        
        if failed > 0:
            print("\nFAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"❌ {result['test']}: {result['details']}")
        
        return passed, failed, self.test_results

if __name__ == "__main__":
    tester = FamilyEmotionsAPITester()
    passed, failed, results = tester.run_all_tests()
    
    # Exit with error code if any tests failed
    sys.exit(1 if failed > 0 else 0)