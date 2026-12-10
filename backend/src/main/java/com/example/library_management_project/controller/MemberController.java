package com.example.library_management_project.controller;


import com.example.library_management_project.dto.CreateMemberRequestDTO;
import com.example.library_management_project.dto.CreateMemberResponseDTO;
import com.example.library_management_project.dto.UpdateMemberRequestDTO;
import com.example.library_management_project.dto.UpdateMemberResponseDTO;
import com.example.library_management_project.service.MemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/member/library")
public class MemberController {
    private MemberService memberService;

    public MemberController(MemberService memberService) {
        this.memberService = memberService;
    }

    @PostMapping
    public ResponseEntity<CreateMemberResponseDTO> createMember(
            @Valid @RequestBody CreateMemberRequestDTO memberResponseDto) {
        CreateMemberResponseDTO createdMember = memberService.createMember(memberResponseDto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdMember);


    }

    @GetMapping("/{id}")
    public ResponseEntity<CreateMemberResponseDTO> getMember(@PathVariable Long id) {
        CreateMemberResponseDTO memberResp = memberService.getMember(id);

        return ResponseEntity.ok(memberResp);
    }

    @GetMapping
    public ResponseEntity <List<CreateMemberResponseDTO>> getallMember() {
        List<CreateMemberResponseDTO> memberList = memberService.getallMember();

        return ResponseEntity.ok(memberList);
    }

    @GetMapping("/all")
    public ResponseEntity<List<CreateMemberResponseDTO>>
    getAllMembersWithStatus() {

        return ResponseEntity.ok(
                memberService.getAllMembersWithStatus()
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<UpdateMemberResponseDTO>updateMember(@PathVariable Long id,
                                                               @Valid @RequestBody UpdateMemberRequestDTO memberReq ){
        UpdateMemberResponseDTO memberResp =
                memberService.updateMember(id, memberReq);

        return ResponseEntity.ok(memberResp);

    }


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMember(@PathVariable Long id){
        memberService.deleteMember(id);

        return ResponseEntity
                .noContent()
                .build();
    }


    //soft delete
    @PatchMapping("/delete-soft/{id}")
    public ResponseEntity<Void> deleteMemberSoftly(@PathVariable Long id) {
        memberService.deleteMemberSoftly(id);

        return ResponseEntity
                .noContent()
                .build();
    }

    @PatchMapping("/restore/{id}")
    public ResponseEntity<Void> restoreMember(@PathVariable Long id) {

        memberService.restoreMember(id);

        return ResponseEntity.noContent().build();
    }


}
